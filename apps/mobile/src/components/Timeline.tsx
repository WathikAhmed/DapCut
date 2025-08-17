import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  Dimensions,
  PanGestureHandler,
  State,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setCurrentTime, setZoom } from '../store/uiSlice';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface TimelineProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
}

const Timeline: React.FC<TimelineProps> = ({ duration, currentTime, onSeek }) => {
  const dispatch = useDispatch();
  const { zoom, selectedClipId } = useSelector((state: RootState) => state.ui);
  const { currentProject } = useSelector((state: RootState) => state.project);

  const playheadPosition = useSharedValue(0);
  const timelineWidth = width * zoom;
  const pixelsPerMs = timelineWidth / (duration || 1);

  // Update playhead position when currentTime changes
  React.useEffect(() => {
    playheadPosition.value = (currentTime / (duration || 1)) * timelineWidth;
  }, [currentTime, duration, timelineWidth]);

  const panGestureHandler = useAnimatedGestureHandler({
    onStart: (_, context: any) => {
      context.startX = playheadPosition.value;
    },
    onActive: (event, context) => {
      const newPosition = Math.max(0, Math.min(timelineWidth, context.startX + event.translationX));
      playheadPosition.value = newPosition;
      
      const newTime = (newPosition / timelineWidth) * duration;
      runOnJS(onSeek)(newTime);
    },
  });

  const playheadStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: playheadPosition.value }],
    };
  });

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const renderTimeMarkers = () => {
    const markers = [];
    const interval = 5000; // 5 seconds
    const markerCount = Math.ceil(duration / interval);

    for (let i = 0; i <= markerCount; i++) {
      const time = i * interval;
      const position = (time / duration) * timelineWidth;

      markers.push(
        <View key={i} style={[styles.timeMarker, { left: position }]}>
          <View style={styles.markerLine} />
          <Text style={styles.markerText}>{formatTime(time)}</Text>
        </View>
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
        <TouchableOpacity
          key={clip.id}
          style={[
            styles.videoClip,
            {
              width: clipWidth,
              left: clipLeft,
              backgroundColor: isSelected ? '#667eea' : '#4a90e2',
            },
          ]}
          onPress={() => dispatch({ type: 'ui/setSelectedClipId', payload: clip.id })}
        >
          <Text style={styles.clipText} numberOfLines={1}>
            {clip.name}
          </Text>
        </TouchableOpacity>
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
        <TouchableOpacity
          key={clip.id}
          style={[
            styles.audioClip,
            {
              width: clipWidth,
              left: clipLeft,
              backgroundColor: isSelected ? '#f5576c' : '#e74c3c',
            },
          ]}
          onPress={() => dispatch({ type: 'ui/setSelectedClipId', payload: clip.id })}
        >
          <Text style={styles.clipText} numberOfLines={1}>
            {clip.name}
          </Text>
        </TouchableOpacity>
      );
    });
  };

  return (
    <View style={styles.container}>
      {/* Timeline Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          onPress={() => dispatch(setZoom(Math.max(0.5, zoom - 0.5)))}
          style={styles.zoomButton}
        >
          <Text style={styles.zoomText}>-</Text>
        </TouchableOpacity>
        
        <Text style={styles.timeDisplay}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>
        
        <TouchableOpacity
          onPress={() => dispatch(setZoom(Math.min(3, zoom + 0.5)))}
          style={styles.zoomButton}
        >
          <Text style={styles.zoomText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Timeline */}
      <ScrollView
        horizontal
        style={styles.timeline}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ width: timelineWidth }}
      >
        {/* Time Markers */}
        <View style={styles.timeMarkersContainer}>
          {renderTimeMarkers()}
        </View>

        {/* Video Track */}
        <View style={styles.track}>
          <Text style={styles.trackLabel}>Video</Text>
          <View style={styles.trackContent}>
            {renderVideoTrack()}
          </View>
        </View>

        {/* Audio Track */}
        <View style={styles.track}>
          <Text style={styles.trackLabel}>Audio</Text>
          <View style={styles.trackContent}>
            {renderAudioTrack()}
          </View>
        </View>

        {/* Playhead */}
        <PanGestureHandler onGestureEvent={panGestureHandler}>
          <Animated.View style={[styles.playhead, playheadStyle]} />
        </PanGestureHandler>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2a2a2a',
    borderTopWidth: 1,
    borderTopColor: '#444444',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#333333',
  },
  zoomButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  timeDisplay: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  timeline: {
    height: 120,
    backgroundColor: '#1a1a1a',
  },
  timeMarkersContainer: {
    height: 20,
    position: 'relative',
  },
  timeMarker: {
    position: 'absolute',
    alignItems: 'center',
  },
  markerLine: {
    width: 1,
    height: 10,
    backgroundColor: '#666666',
  },
  markerText: {
    color: '#666666',
    fontSize: 10,
    marginTop: 2,
  },
  track: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  trackLabel: {
    width: 60,
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
    backgroundColor: '#333333',
    paddingVertical: 4,
  },
  trackContent: {
    flex: 1,
    height: '100%',
    position: 'relative',
  },
  videoClip: {
    position: 'absolute',
    height: 40,
    top: 5,
    borderRadius: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  audioClip: {
    position: 'absolute',
    height: 40,
    top: 5,
    borderRadius: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  clipText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  playhead: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#ff4444',
    zIndex: 10,
  },
});

export default Timeline;