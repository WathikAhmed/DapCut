import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  SafeAreaView,
} from 'react-native';
import { Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { setIsPlaying, setCurrentTime } from '../store/uiSlice';

import Timeline from '../components/Timeline';
import ToolPanel from '../components/ToolPanel';
import EffectsPanel from '../components/EffectsPanel';

const { width, height } = Dimensions.get('window');

interface EditorScreenProps {
  navigation: any;
  route: any;
}

const EditorScreen: React.FC<EditorScreenProps> = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { isPlaying, currentTime, showEffectsPanel } = useSelector((state: RootState) => state.ui);
  const { currentProject } = useSelector((state: RootState) => state.project);
  
  const videoRef = useRef<Video>(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const { videoUri } = route.params || {};

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      dispatch(setIsPlaying(!isPlaying));
    }
  };

  const handleVideoLoad = (status: any) => {
    if (status.isLoaded) {
      setVideoDuration(status.durationMillis || 0);
    }
  };

  const handleVideoUpdate = (status: any) => {
    if (status.isLoaded && status.positionMillis !== undefined) {
      dispatch(setCurrentTime(status.positionMillis));
    }
  };

  const handleSeek = async (time: number) => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(time);
      dispatch(setCurrentTime(time));
    }
  };

  const handleExport = () => {
    navigation.navigate('Export');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>DapCut Editor</Text>
        <TouchableOpacity onPress={handleExport}>
          <Ionicons name="download" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Video Preview */}
      <View style={styles.previewContainer}>
        {videoUri ? (
          <Video
            ref={videoRef}
            source={{ uri: videoUri }}
            style={styles.video}
            resizeMode="contain"
            shouldPlay={isPlaying}
            isLooping={false}
            onLoad={handleVideoLoad}
            onPlaybackStatusUpdate={handleVideoUpdate}
          />
        ) : (
          <View style={styles.placeholderVideo}>
            <Ionicons name="videocam" size={64} color="#666666" />
            <Text style={styles.placeholderText}>No video selected</Text>
          </View>
        )}

        {/* Playback Controls */}
        <View style={styles.playbackControls}>
          <TouchableOpacity onPress={() => handleSeek(Math.max(0, currentTime - 5000))}>
            <Ionicons name="play-back" size={24} color="#ffffff" />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
            <Ionicons 
              name={isPlaying ? "pause" : "play"} 
              size={32} 
              color="#ffffff" 
            />
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => handleSeek(Math.min(videoDuration, currentTime + 5000))}>
            <Ionicons name="play-forward" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tool Panel */}
      <ToolPanel />

      {/* Timeline */}
      <Timeline 
        duration={videoDuration}
        currentTime={currentTime}
        onSeek={handleSeek}
      />

      {/* Effects Panel */}
      {showEffectsPanel && <EffectsPanel />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2a2a2a',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  previewContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    position: 'relative',
  },
  video: {
    width: width,
    height: width * (9/16), // 16:9 aspect ratio
  },
  placeholderVideo: {
    width: width,
    height: width * (9/16),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#333333',
  },
  placeholderText: {
    color: '#666666',
    fontSize: 16,
    marginTop: 8,
  },
  playbackControls: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  playButton: {
    marginHorizontal: 20,
    padding: 8,
  },
});

export default EditorScreen;