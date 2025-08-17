import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import {
  toggleEffectsPanel,
  toggleTransitionsPanel,
  toggleTextPanel,
  toggleAudioPanel,
} from '../store/uiSlice';

const ToolPanel: React.FC = () => {
  const dispatch = useDispatch();

  const tools = [
    {
      id: 'cut',
      name: 'Cut',
      icon: 'cut',
      onPress: () => {},
    },
    {
      id: 'split',
      name: 'Split',
      icon: 'resize',
      onPress: () => {},
    },
    {
      id: 'speed',
      name: 'Speed',
      icon: 'speedometer',
      onPress: () => {},
    },
    {
      id: 'rotate',
      name: 'Rotate',
      icon: 'refresh',
      onPress: () => {},
    },
    {
      id: 'crop',
      name: 'Crop',
      icon: 'crop',
      onPress: () => {},
    },
    {
      id: 'effects',
      name: 'Effects',
      icon: 'color-palette',
      onPress: () => dispatch(toggleEffectsPanel()),
    },
    {
      id: 'transitions',
      name: 'Transitions',
      icon: 'swap-horizontal',
      onPress: () => dispatch(toggleTransitionsPanel()),
    },
    {
      id: 'text',
      name: 'Text',
      icon: 'text',
      onPress: () => dispatch(toggleTextPanel()),
    },
    {
      id: 'audio',
      name: 'Audio',
      icon: 'musical-notes',
      onPress: () => dispatch(toggleAudioPanel()),
    },
    {
      id: 'stickers',
      name: 'Stickers',
      icon: 'happy',
      onPress: () => {},
    },
    {
      id: 'filters',
      name: 'Filters',
      icon: 'camera',
      onPress: () => {},
    },
    {
      id: 'chromakey',
      name: 'Green Screen',
      icon: 'leaf',
      onPress: () => {},
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tools.map((tool) => (
          <TouchableOpacity
            key={tool.id}
            style={styles.toolButton}
            onPress={tool.onPress}
          >
            <View style={styles.iconContainer}>
              <Ionicons name={tool.icon as any} size={24} color="#ffffff" />
            </View>
            <Text style={styles.toolText}>{tool.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#333333',
    borderTopWidth: 1,
    borderTopColor: '#444444',
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 8,
  },
  toolButton: {
    alignItems: 'center',
    marginHorizontal: 8,
    minWidth: 60,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  toolText: {
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default ToolPanel;