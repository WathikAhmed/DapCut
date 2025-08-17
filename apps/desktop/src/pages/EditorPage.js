import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setCurrentTime, setIsPlaying, setZoom } from '../store';

const EditorPage = () => {
  const dispatch = useDispatch();
  const { currentTime, isPlaying, zoom } = useSelector(state => state.ui);
  const [videoUrl, setVideoUrl] = useState('');
  const [previewHeight, setPreviewHeight] = useState(400);
  const [videoDuration, setVideoDuration] = useState(60);
  const [clips, setClips] = useState([]);
  const videoRef = React.useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingClip, setIsDraggingClip] = useState(false);
  const [timelineWidth, setTimelineWidth] = useState(800);
  const timelineRef = React.useRef(null);
  const [draggedClipId, setDraggedClipId] = useState(null);
  const [selectedClipId, setSelectedClipId] = useState(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [captions, setCaptions] = useState([]);
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);

  const generateCaptions = async () => {
    if (!videoRef.current || !videoUrl) return;
    
    setIsGeneratingCaptions(true);
    const video = videoRef.current;
    
    // Create audio context to extract audio
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaElementSource(video);
    const analyser = audioContext.createAnalyser();
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    
    // Mock captions generation (in real app, would use speech-to-text API)
    const mockCaptions = [
      { id: 1, text: 'Welcome to this video', startTime: 0, endTime: 2 },
      { id: 2, text: 'Today we will learn about video editing', startTime: 2.5, endTime: 5 },
      { id: 3, text: 'Using professional tools and techniques', startTime: 5.5, endTime: 8 },
      { id: 4, text: 'Let\'s get started with the basics', startTime: 8.5, endTime: 11 },
      { id: 5, text: 'First, import your video file', startTime: 11.5, endTime: 14 }
    ];
    
    // Simulate processing time
    setTimeout(() => {
      setCaptions(mockCaptions);
      setIsGeneratingCaptions(false);
    }, 2000);
  };

  const getCurrentCaption = () => {
    const currentTimeSeconds = currentTime / 1000;
    return captions.find(caption => 
      currentTimeSeconds >= caption.startTime && currentTimeSeconds <= caption.endTime
    );
  };

  const handleClipClick = (e, clipId) => {
    e.stopPropagation();
    setSelectedClipId(clipId);
  };

  const deleteSelectedClip = () => {
    if (selectedClipId) {
      setClips(prev => prev.filter(clip => clip.id !== selectedClipId));
      setSelectedClipId(null);
    }
  };

  const handleClipMouseDown = (e, clipId) => {
    e.stopPropagation();
    setIsDraggingClip(true);
    setDraggedClipId(clipId);
    const rect = timelineRef.current.getBoundingClientRect();
    const clipRect = e.target.getBoundingClientRect();
    setDragOffset(e.clientX - clipRect.left);
  };

  const handleClipDrag = (e) => {
    if (isDraggingClip && draggedClipId && timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const newX = e.clientX - rect.left - dragOffset;
      let newPosition = Math.max(0, (newX / timelineWidth) * videoDuration);
      
      const snapInterval = 0.5;
      newPosition = Math.round(newPosition / snapInterval) * snapInterval;
      
      setClips(prev => prev.map(clip => 
        clip.id === draggedClipId 
          ? { ...clip, position: newPosition }
          : clip
      ));
    }
  };

  const handleClipMouseUp = () => {
    setIsDraggingClip(false);
    setDraggedClipId(null);
  };

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelectedClip();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedClipId]);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e) => {
    if (isDragging) {
      const newHeight = Math.max(200, Math.min(600, e.clientY - 100));
      setPreviewHeight(newHeight);
    }
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  React.useEffect(() => {
    if (isDraggingClip) {
      document.addEventListener('mousemove', handleClipDrag);
      document.addEventListener('mouseup', handleClipMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleClipDrag);
        document.removeEventListener('mouseup', handleClipMouseUp);
      };
    }
  }, [isDraggingClip, draggedClipId, dragOffset, timelineWidth, videoDuration]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      const newClip = {
        id: Date.now(),
        name: file.name,
        url: url,
        startTime: 0,
        duration: 0,
        position: 0
      };
      setClips([newClip]);
    }
  };

  const handleVideoLoad = () => {
    if (videoRef.current) {
      const duration = videoRef.current.duration;
      setVideoDuration(duration);
      setClips(prev => prev.map(clip => ({ ...clip, duration })));
    }
  };

  const handleTimelineClick = (e) => {
    if (timelineRef.current && videoRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / timelineWidth) * videoDuration;
      videoRef.current.currentTime = newTime;
      dispatch(setCurrentTime(newTime * 1000));
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        // Find which clip should be playing at current time
        const currentTimeSeconds = currentTime / 1000;
        const activeClip = clips.find(clip => 
          currentTimeSeconds >= clip.position && 
          currentTimeSeconds < clip.position + clip.duration
        );
        
        if (activeClip) {
          // Set video to correct position within the clip
          const clipOffset = currentTimeSeconds - activeClip.position;
          videoRef.current.currentTime = activeClip.startTime + clipOffset;
        }
        videoRef.current.play();
      }
    }
    dispatch(setIsPlaying(!isPlaying));
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      if (videoRef.current && isPlaying) {
        const videoTime = videoRef.current.currentTime;
        const timelineTime = currentTime / 1000;
        
        // Find active clip at current timeline position
        const activeClip = clips.find(clip => 
          timelineTime >= clip.position && 
          timelineTime < clip.position + clip.duration
        );
        
        if (activeClip) {
          // Check if we've reached the end of this clip
          const clipProgress = timelineTime - activeClip.position;
          if (clipProgress >= activeClip.duration) {
            // Move to next clip or pause
            const nextClip = clips.find(clip => clip.position > activeClip.position + activeClip.duration);
            if (nextClip) {
              dispatch(setCurrentTime(nextClip.position * 1000));
              videoRef.current.currentTime = nextClip.startTime;
            } else {
              videoRef.current.pause();
              dispatch(setIsPlaying(false));
            }
          } else {
            // Normal playback within clip
            dispatch(setCurrentTime((activeClip.position + clipProgress + 0.1) * 1000));
          }
        } else {
          // No clip at current position, pause
          videoRef.current.pause();
          dispatch(setIsPlaying(false));
        }
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, dispatch, clips, currentTime]);

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ 
        background: '#2a2a2a', 
        padding: '15px 20px', 
        borderBottom: '1px solid #444',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
          🎬 DapCut - Professional Video Editor
        </h1>
        <input 
          type="file" 
          accept="video/*" 
          onChange={handleFileUpload}
          style={{ 
            background: '#667eea', 
            color: 'white', 
            border: 'none', 
            padding: '8px 16px', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        />
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <div style={{ 
          width: '250px', 
          background: '#2a2a2a', 
          padding: '20px',
          borderRight: '1px solid #444'
        }}>
          <h3>Tools</h3>
          <div onClick={() => {
            if (videoRef.current && clips.length > 0) {
              const splitTime = videoRef.current.currentTime;
              const clipToSplit = clips.find(clip => 
                splitTime >= clip.position && splitTime <= clip.position + clip.duration
              );
              
              if (clipToSplit) {
                const newClips = clips.filter(c => c.id !== clipToSplit.id);
                const clip1 = {
                  ...clipToSplit,
                  id: Date.now(),
                  duration: splitTime - clipToSplit.position,
                  startTime: clipToSplit.startTime
                };
                const clip2 = {
                  ...clipToSplit,
                  id: Date.now() + 1,
                  position: splitTime,
                  duration: clipToSplit.duration - (splitTime - clipToSplit.position),
                  startTime: clipToSplit.startTime + (splitTime - clipToSplit.position)
                };
                setClips([...newClips, clip1, clip2]);
              }
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: '#333', borderRadius: '8px', cursor: 'pointer'
          }}>
            ✂️ Split at Playhead
          </div>
          <div onClick={() => {
            if (videoRef.current) {
              videoRef.current.style.filter = videoRef.current.style.filter ? '' : 'blur(2px)';
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: '#333', borderRadius: '8px', cursor: 'pointer'
          }}>
            ✨ Blur Effect
          </div>
          <div onClick={() => {
            if (videoRef.current) {
              videoRef.current.playbackRate = videoRef.current.playbackRate === 1 ? 0.5 : 1;
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: '#333', borderRadius: '8px', cursor: 'pointer'
          }}>
            🎵 Speed (0.5x/1x)
          </div>
          <div onClick={() => {
            if (videoRef.current) {
              videoRef.current.style.transform = videoRef.current.style.transform ? '' : 'rotate(90deg)';
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: '#333', borderRadius: '8px', cursor: 'pointer'
          }}>
            🔄 Rotate
          </div>
          <div onClick={() => {
            if (videoRef.current) {
              videoRef.current.style.filter = videoRef.current.style.filter === 'grayscale(100%)' ? '' : 'grayscale(100%)';
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: '#333', borderRadius: '8px', cursor: 'pointer'
          }}>
            🤖 B&W Filter
          </div>
          <div onClick={generateCaptions} style={{
            padding: '12px', margin: '8px 0', 
            background: isGeneratingCaptions ? '#f39c12' : captions.length > 0 ? '#27ae60' : '#333', 
            borderRadius: '8px', cursor: 'pointer'
          }}>
            💬 {isGeneratingCaptions ? 'Generating...' : captions.length > 0 ? 'Captions Ready' : 'Auto Captions'}
          </div>
          <div onClick={() => setShowCaptions(!showCaptions)} style={{
            padding: '12px', margin: '8px 0', 
            background: showCaptions ? '#667eea' : '#666', 
            borderRadius: '8px', cursor: 'pointer'
          }}>
            👁️ {showCaptions ? 'Hide Captions' : 'Show Captions'}
          </div>
          <div onClick={deleteSelectedClip} style={{
            padding: '12px', margin: '8px 0', background: selectedClipId ? '#d63031' : '#666', borderRadius: '8px', cursor: selectedClipId ? 'pointer' : 'not-allowed'
          }}>
            🗑️ Delete Clip
          </div>
          <div onClick={() => {
            if (selectedClipId) {
              const clipToDupe = clips.find(c => c.id === selectedClipId);
              if (clipToDupe) {
                const newClip = {
                  ...clipToDupe,
                  id: Date.now(),
                  position: clipToDupe.position + clipToDupe.duration + 0.1
                };
                setClips(prev => [...prev, newClip]);
              }
            }
          }} style={{
            padding: '12px', margin: '8px 0', background: selectedClipId ? '#00b894' : '#666', borderRadius: '8px', cursor: selectedClipId ? 'pointer' : 'not-allowed'
          }}>
            📋 Duplicate Clip
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Video Preview */}
          <div style={{ 
            height: `${previewHeight}px`,
            background: '#000', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            position: 'relative'
          }}>
            {videoUrl ? (
              <video 
                ref={videoRef}
                src={videoUrl}
                style={{ maxWidth: '100%', maxHeight: '100%' }}
                controls={false}
                onTimeUpdate={(e) => dispatch(setCurrentTime(e.target.currentTime * 1000))}
                onLoadedMetadata={handleVideoLoad}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#666' }}>
                <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎬</div>
                <h3>Import a video to start editing</h3>
                <p>Drag and drop or use the import button above</p>
              </div>
            )}
            
            {/* Caption Overlay */}
            {showCaptions && getCurrentCaption() && (
              <div style={{
                position: 'absolute',
                bottom: '80px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.8)',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: 'bold',
                textAlign: 'center',
                maxWidth: '80%',
                border: '2px solid #667eea'
              }}>
                {getCurrentCaption().text}
              </div>
            )}
            
            <div style={{
              position: 'absolute',
              bottom: '20px',
              display: 'flex',
              gap: '10px',
              background: 'rgba(0,0,0,0.8)',
              padding: '10px 20px',
              borderRadius: '25px'
            }}>
              <button 
                onClick={handlePlayPause}
                style={{
                  background: '#667eea',
                  border: 'none',
                  color: 'white',
                  padding: '10px 15px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              <span style={{ 
                alignSelf: 'center', 
                fontFamily: 'monospace',
                color: '#ccc'
              }}>
                {formatTime(currentTime)}
              </span>
            </div>
          </div>

          {/* Resize Handle */}
          <div 
            onMouseDown={handleMouseDown}
            style={{
              height: '4px',
              background: '#444',
              cursor: 'ns-resize',
              borderTop: '1px solid #666',
              borderBottom: '1px solid #666'
            }}
          />

          {/* Timeline */}
          <div style={{ 
            height: '200px', 
            background: '#2a2a2a', 
            borderTop: '1px solid #444',
            padding: '20px'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '15px'
            }}>
              <h3>Timeline</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button 
                  onClick={() => {
                    const newZoom = Math.max(0.5, zoom - 0.2);
                    dispatch(setZoom(newZoom));
                    setTimelineWidth(800 * newZoom);
                  }}
                  style={{
                    background: '#667eea',
                    border: 'none',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  -
                </button>
                <span>{Math.round(zoom * 100)}%</span>
                <button 
                  onClick={() => {
                    const newZoom = Math.min(3, zoom + 0.2);
                    dispatch(setZoom(newZoom));
                    setTimelineWidth(800 * newZoom);
                  }}
                  style={{
                    background: '#667eea',
                    border: 'none',
                    color: 'white',
                    width: '30px',
                    height: '30px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Timeline Ruler */}
            <div style={{ height: '30px', background: '#333', display: 'flex', alignItems: 'center', paddingLeft: '100px' }}>
              {Array.from({ length: Math.ceil(videoDuration / 5) }, (_, i) => (
                <div key={i} style={{ width: `${(5 / videoDuration) * timelineWidth}px`, fontSize: '10px', color: '#888' }}>
                  {Math.floor(i * 5 / 60)}:{(i * 5 % 60).toString().padStart(2, '0')}
                </div>
              ))}
            </div>

            {/* Timeline Tracks */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Video Track */}
              <div style={{ display: 'flex', alignItems: 'center', height: '60px', borderBottom: '1px solid #444' }}>
                <div style={{ width: '100px', fontSize: '12px', color: '#ccc', textAlign: 'center', background: '#2a2a2a' }}>
                  Video
                </div>
                <div 
                  ref={timelineRef}
                  onClick={handleTimelineClick}
                  style={{ 
                    flex: 1, 
                    height: '50px', 
                    background: '#1a1a1a',
                    position: 'relative',
                    cursor: 'pointer',
                    width: `${timelineWidth}px`
                  }}>
                  {/* Video Clips */}
                  {clips.map(clip => {
                    const clipWidth = (clip.duration / videoDuration) * timelineWidth;
                    const clipLeft = (clip.position / videoDuration) * timelineWidth;
                    return (
                      <div 
                        key={clip.id}
                        onMouseDown={(e) => handleClipMouseDown(e, clip.id)}
                        onClick={(e) => handleClipClick(e, clip.id)}
                        style={{
                          position: 'absolute',
                          left: `${clipLeft}px`,
                          top: '5px',
                          width: `${clipWidth}px`,
                          height: '40px',
                          background: selectedClipId === clip.id ? 'linear-gradient(45deg, #ff6b6b, #ee5a24)' : 
                                    draggedClipId === clip.id ? 'linear-gradient(45deg, #88a0ff, #9966cc)' : 
                                    'linear-gradient(45deg, #667eea, #764ba2)',
                          borderRadius: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0 8px',
                          fontSize: '11px',
                          color: 'white',
                          cursor: isDraggingClip ? 'grabbing' : 'grab',
                          border: selectedClipId === clip.id ? '2px solid #ffd700' : 
                                 draggedClipId === clip.id ? '2px solid #fff' : '1px solid #888',
                          overflow: 'hidden',
                          zIndex: selectedClipId === clip.id ? 10 : draggedClipId === clip.id ? 5 : 1,
                          boxShadow: selectedClipId === clip.id ? '0 0 10px rgba(255, 215, 0, 0.5)' : 'none'
                        }}>
                        {clip.name.substring(0, 20)}
                        {/* Trim handles */}
                        {selectedClipId === clip.id && (
                          <>
                            <div style={{
                              position: 'absolute',
                              left: '0',
                              top: '0',
                              bottom: '0',
                              width: '4px',
                              background: '#ffd700',
                              cursor: 'ew-resize'
                            }} />
                            <div style={{
                              position: 'absolute',
                              right: '0',
                              top: '0',
                              bottom: '0',
                              width: '4px',
                              background: '#ffd700',
                              cursor: 'ew-resize'
                            }} />
                          </>
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Playhead */}
                  <div style={{
                    position: 'absolute',
                    top: '0',
                    bottom: '0',
                    width: '2px',
                    background: '#ff4444',
                    left: `${(currentTime / 1000 / videoDuration) * timelineWidth}px`,
                    zIndex: 10,
                    pointerEvents: 'none'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '-8px',
                      left: '-6px',
                      width: '14px',
                      height: '14px',
                      background: '#ff4444',
                      borderRadius: '50%'
                    }} />
                  </div>
                </div>
              </div>
              
              {/* Audio Track */}
              <div style={{ display: 'flex', alignItems: 'center', height: '40px', borderBottom: '1px solid #444' }}>
                <div style={{ width: '100px', fontSize: '12px', color: '#ccc', textAlign: 'center', background: '#2a2a2a' }}>
                  Audio
                </div>
                <div style={{ flex: 1, height: '30px', background: '#1a1a1a', position: 'relative' }} />
              </div>
              
              {/* Captions Track */}
              {captions.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', height: '40px', borderBottom: '1px solid #444' }}>
                  <div style={{ width: '100px', fontSize: '12px', color: '#ccc', textAlign: 'center', background: '#2a2a2a' }}>
                    Captions
                  </div>
                  <div style={{ flex: 1, height: '30px', background: '#1a1a1a', position: 'relative' }}>
                    {captions.map(caption => {
                      const captionWidth = ((caption.endTime - caption.startTime) / videoDuration) * timelineWidth;
                      const captionLeft = (caption.startTime / videoDuration) * timelineWidth;
                      return (
                        <div 
                          key={caption.id}
                          style={{
                            position: 'absolute',
                            left: `${captionLeft}px`,
                            top: '2px',
                            width: `${captionWidth}px`,
                            height: '26px',
                            background: 'linear-gradient(45deg, #667eea, #764ba2)',
                            borderRadius: '3px',
                            display: 'flex',
                            alignItems: 'center',
                            padding: '0 6px',
                            fontSize: '10px',
                            color: 'white',
                            overflow: 'hidden',
                            border: '1px solid #888'
                          }}>
                          {caption.text.substring(0, 15)}...
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;