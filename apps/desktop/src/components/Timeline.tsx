import React, { useRef, useEffect, useState } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setCurrentTime, setZoom, setSelectedClipId } from '../store/uiSlice';

const Timeline: React.FC = () => {
  const dispatch = useDispatch();
  const { currentProject } = useSelector((state: RootState) => state.project);
  const { currentTime, zoom, selectedClipId } = useSelector((state: RootState) => state.ui);
  
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);

  const duration = currentProject?.duration || 60000; // Default 1 minute
  const timelineWidth = 1000 * zoom;
  const pixelsPerMs = timelineWidth / duration;

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newTime = (x / timelineWidth) * duration;
    
    dispatch(setCurrentTime(Math.max(0, Math.min(duration, newTime))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const newTime = (x / timelineWidth) * duration;
    
    dispatch(setCurrentTime(Math.max(0, Math.min(duration, newTime))));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderTimeRuler = () => {
    const markers = [];
    const interval = 5000; // 5 seconds
    const markerCount = Math.ceil(duration / interval);

    for (let i = 0; i <= markerCount; i++) {
      const time = i * interval;
      const position = (time / duration) * timelineWidth;

      markers.push(
        <TimeMarker key={i} style={{ left: position }}>
          <MarkerLine />
          <MarkerText>{formatTime(time)}</MarkerText>
        </TimeMarker>
      );
    }

    return markers;
  };

  const renderVideoTrack = () => {
    if (!currentProject?.videoTracks.length) return null;

    return currentProject.videoTracks.map((clip, index) => {
      const clipWidth = ((clip.endTime - clip.startTime) / duration) * timelineWidth;
      const clipLeft = (clip.startTime / duration) * timelineWidth;
      const isSelected = clip.id === selectedClipId;

      return (
        <VideoClip
          key={clip.id}
          style={{
            width: clipWidth,
            left: clipLeft,
          }}
          $isSelected={isSelected}
          onClick={(e) => {
            e.stopPropagation();
            dispatch(setSelectedClipId(clip.id));
          }}
        >
          <ClipContent>
            <ClipName>{clip.name}</ClipName>
            <ClipDuration>{formatTime(clip.endTime - clip.startTime)}</ClipDuration>
          </ClipContent>
          
          {/* Resize handles */}
          <ResizeHandle className="left" />
          <ResizeHandle className="right" />
        </VideoClip>
      );
    });
  };

  const renderAudioTrack = () => {
    if (!currentProject?.audioTracks.length) return null;

    return currentProject.audioTracks.map((clip) => {
      const clipWidth = ((clip.endTime - clip.startTime) / duration) * timelineWidth;
      const clipLeft = (clip.startTime / duration) * timelineWidth;
      const isSelected = clip.id === selectedClipId;

      return (
        <AudioClip
          key={clip.id}
          style={{
            width: clipWidth,
            left: clipLeft,
          }}
          $isSelected={isSelected}
          onClick={(e) => {
            e.stopPropagation();
            dispatch(setSelectedClipId(clip.id));
          }}
        >
          <ClipContent>
            <ClipName>{clip.name}</ClipName>
            <ClipDuration>{formatTime(clip.endTime - clip.startTime)}</ClipDuration>
          </ClipContent>
          
          {/* Audio waveform visualization would go here */}
          <AudioWaveform />
          
          <ResizeHandle className="left" />
          <ResizeHandle className="right" />
        </AudioClip>
      );
    });
  };

  const renderTextTrack = () => {
    if (!currentProject?.textTracks.length) return null;

    return currentProject.textTracks.map((clip) => {
      const clipWidth = ((clip.endTime - clip.startTime) / duration) * timelineWidth;
      const clipLeft = (clip.startTime / duration) * timelineWidth;
      const isSelected = clip.id === selectedClipId;

      return (
        <TextClip
          key={clip.id}
          style={{
            width: clipWidth,
            left: clipLeft,
          }}
          $isSelected={isSelected}
          onClick={(e) => {
            e.stopPropagation();
            dispatch(setSelectedClipId(clip.id));
          }}
        >
          <ClipContent>
            <ClipName>{clip.text.substring(0, 20)}...</ClipName>
            <ClipDuration>{formatTime(clip.endTime - clip.startTime)}</ClipDuration>
          </ClipContent>
          
          <ResizeHandle className="left" />
          <ResizeHandle className="right" />
        </TextClip>
      );
    });
  };

  return (
    <TimelineContainer>
      <TimelineHeader>
        <TimelineTitle>Timeline</TimelineTitle>
        <TimelineControls>
          <ZoomButton onClick={() => dispatch(setZoom(Math.max(0.1, zoom - 0.2)))}>
            -
          </ZoomButton>
          <ZoomLevel>{Math.round(zoom * 100)}%</ZoomLevel>
          <ZoomButton onClick={() => dispatch(setZoom(Math.min(5, zoom + 0.2)))}>
            +
          </ZoomButton>
        </TimelineControls>
      </TimelineHeader>

      <TimelineContent>
        <TrackLabels>
          <TrackLabel>Video</TrackLabel>
          <TrackLabel>Audio</TrackLabel>
          <TrackLabel>Text</TrackLabel>
        </TrackLabels>

        <TimelineViewport
          ref={timelineRef}
          onClick={handleTimelineClick}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          <TimelineCanvas style={{ width: timelineWidth }}>
            {/* Time ruler */}
            <TimeRuler>
              {renderTimeRuler()}
            </TimeRuler>

            {/* Video track */}
            <Track>
              {renderVideoTrack()}
            </Track>

            {/* Audio track */}
            <Track>
              {renderAudioTrack()}
            </Track>

            {/* Text track */}
            <Track>
              {renderTextTrack()}
            </Track>

            {/* Playhead */}
            <Playhead
              style={{
                left: (currentTime / duration) * timelineWidth,
              }}
            />
          </TimelineCanvas>
        </TimelineViewport>
      </TimelineContent>
    </TimelineContainer>
  );
};

const TimelineContainer = styled.div`
  height: 300px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
`;

const TimelineHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.surfaceLight};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TimelineTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const TimelineControls = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ZoomButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  font-weight: bold;
  
  &:hover {
    background-color: ${({ theme }) => theme.colors.primary}dd;
  }
`;

const ZoomLevel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  min-width: 40px;
  text-align: center;
`;

const TimelineContent = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
`;

const TrackLabels = styled.div`
  width: 100px;
  background-color: ${({ theme }) => theme.colors.surfaceLight};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
`;

const TrackLabel = styled.div`
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TimelineViewport = styled.div`
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  cursor: pointer;
`;

const TimelineCanvas = styled.div`
  height: 100%;
  position: relative;
  min-width: 100%;
`;

const TimeRuler = styled.div`
  height: 30px;
  position: relative;
  background-color: ${({ theme }) => theme.colors.background};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TimeMarker = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const MarkerLine = styled.div`
  width: 1px;
  height: 15px;
  background-color: ${({ theme }) => theme.colors.border};
`;

const MarkerText = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: 2px;
`;

const Track = styled.div`
  height: 60px;
  position: relative;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const ClipBase = styled.div<{ $isSelected: boolean }>`
  position: absolute;
  height: 50px;
  top: 5px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  cursor: pointer;
  border: 2px solid ${({ $isSelected, theme }) => 
    $isSelected ? theme.colors.accent : 'transparent'};
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const VideoClip = styled(ClipBase)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const AudioClip = styled(ClipBase)`
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
`;

const TextClip = styled(ClipBase)`
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
`;

const ClipContent = styled.div`
  padding: ${({ theme }) => theme.spacing.sm};
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

const ClipName = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: white;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ClipDuration = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: rgba(255, 255, 255, 0.8);
`;

const AudioWaveform = styled.div`
  position: absolute;
  bottom: 5px;
  left: 8px;
  right: 8px;
  height: 20px;
  background: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.3) 0px,
    rgba(255, 255, 255, 0.3) 2px,
    transparent 2px,
    transparent 4px
  );
`;

const ResizeHandle = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 8px;
  cursor: ew-resize;
  background-color: rgba(255, 255, 255, 0.2);
  opacity: 0;
  transition: opacity 0.2s;

  &.left {
    left: 0;
    border-radius: ${({ theme }) => theme.borderRadius.md} 0 0 ${({ theme }) => theme.borderRadius.md};
  }

  &.right {
    right: 0;
    border-radius: 0 ${({ theme }) => theme.borderRadius.md} ${({ theme }) => theme.borderRadius.md} 0;
  }

  ${ClipBase}:hover & {
    opacity: 1;
  }
`;

const Playhead = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background-color: ${({ theme }) => theme.colors.accent};
  pointer-events: none;
  z-index: 10;

  &::before {
    content: '';
    position: absolute;
    top: -5px;
    left: -5px;
    width: 12px;
    height: 12px;
    background-color: ${({ theme }) => theme.colors.accent};
    border-radius: 50%;
  }
`;

export default Timeline;