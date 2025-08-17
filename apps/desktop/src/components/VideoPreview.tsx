import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setCurrentTime, setIsPlaying } from '../store/uiSlice';

const VideoPreview: React.FC = () => {
  const dispatch = useDispatch();
  const { currentProject } = useSelector((state: RootState) => state.project);
  const { currentTime, isPlaying } = useSelector((state: RootState) => state.ui);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [videoDimensions, setVideoDimensions] = useState({ width: 1920, height: 1080 });

  useEffect(() => {
    if (videoRef.current && currentProject?.videoTracks.length) {
      const video = videoRef.current;
      video.currentTime = currentTime / 1000;
      
      if (isPlaying) {
        video.play();
      } else {
        video.pause();
      }
    }
  }, [currentTime, isPlaying, currentProject]);

  const handleVideoLoad = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      setVideoDimensions({
        width: video.videoWidth,
        height: video.videoHeight,
      });
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const currentTimeMs = videoRef.current.currentTime * 1000;
      dispatch(setCurrentTime(currentTimeMs));
    }
  };

  const handlePlayPause = () => {
    dispatch(setIsPlaying(!isPlaying));
  };

  const renderVideoComposition = () => {
    // This would render the composed video with all effects, transitions, etc.
    // For now, showing the first video track
    const firstVideoTrack = currentProject?.videoTracks[0];
    
    if (!firstVideoTrack) {
      return (
        <PlaceholderContainer>
          <PlaceholderIcon>🎬</PlaceholderIcon>
          <PlaceholderText>No video loaded</PlaceholderText>
          <PlaceholderSubtext>Import a video to start editing</PlaceholderSubtext>
        </PlaceholderContainer>
      );
    }

    return (
      <VideoElement
        ref={videoRef}
        src={firstVideoTrack.url}
        onLoadedMetadata={handleVideoLoad}
        onTimeUpdate={handleTimeUpdate}
        onClick={handlePlayPause}
      />
    );
  };

  return (
    <PreviewContainer>
      <PreviewHeader>
        <PreviewTitle>Preview</PreviewTitle>
        <PreviewControls>
          <ControlButton onClick={handlePlayPause}>
            {isPlaying ? '⏸️' : '▶️'}
          </ControlButton>
          <TimeDisplay>
            {formatTime(currentTime)} / {formatTime(currentProject?.duration || 0)}
          </TimeDisplay>
        </PreviewControls>
      </PreviewHeader>
      
      <PreviewViewport>
        <VideoContainer>
          {renderVideoComposition()}
          <Canvas ref={canvasRef} />
        </VideoContainer>
        
        <ViewportControls>
          <ZoomControl>
            <ZoomButton>-</ZoomButton>
            <ZoomLevel>100%</ZoomLevel>
            <ZoomButton>+</ZoomButton>
          </ZoomControl>
          
          <ViewportInfo>
            {videoDimensions.width} × {videoDimensions.height}
          </ViewportInfo>
        </ViewportControls>
      </PreviewViewport>
    </PreviewContainer>
  );
};

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const PreviewContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const PreviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surfaceLight};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const PreviewTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text};
`;

const PreviewControls = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const ControlButton = styled.button`
  padding: ${({ theme }) => theme.spacing.sm};
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.primary}dd;
  }
`;

const TimeDisplay = styled.span`
  font-family: monospace;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const PreviewViewport = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #000000;
  position: relative;
`;

const VideoContainer = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
`;

const VideoElement = styled.video`
  max-width: 100%;
  max-height: 100%;
  cursor: pointer;
`;

const Canvas = styled.canvas`
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
`;

const PlaceholderContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const PlaceholderIcon = styled.div`
  font-size: 64px;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const PlaceholderText = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const PlaceholderSubtext = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  opacity: 0.7;
`;

const ViewportControls = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surface};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const ZoomControl = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ZoomButton = styled.button`
  width: 24px;
  height: 24px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background-color: ${({ theme }) => theme.colors.surfaceLight};
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.border};
  }
`;

const ZoomLevel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  min-width: 40px;
  text-align: center;
`;

const ViewportInfo = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textMuted};
`;

export default VideoPreview;