import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch } from 'react-redux';
import { hideAllPanels } from '../store/uiSlice';

const EffectsPanel: React.FC = () => {
  const dispatch = useDispatch();

  const effectCategories = [
    {
      name: 'Basic',
      effects: [
        { id: 'brightness', name: 'Brightness', icon: 'sunny' },
        { id: 'contrast', name: 'Contrast', icon: 'contrast' },
        { id: 'saturation', name: 'Saturation', icon: 'color-palette' },
        { id: 'blur', name: 'Blur', icon: 'radio-button-off' },
      ],
    },
    {
      name: 'Color',
      effects: [
        { id: 'vintage', name: 'Vintage', icon: 'camera-reverse' },
        { id: 'blackwhite', name: 'B&W', icon: 'contrast' },
        { id: 'sepia', name: 'Sepia', icon: 'leaf' },
        { id: 'invert', name: 'Invert', icon: 'invert-mode' },
      ],
    },
    {
      name: 'Artistic',
      effects: [
        { id: 'pixelate', name: 'Pixelate', icon: 'grid' },
        { id: 'glitch', name: 'Glitch', icon: 'flash' },
        { id: 'vignette', name: 'Vignette', icon: 'ellipse' },
        { id: 'noise', name: 'Noise', icon: 'radio' },
      ],
    },
  ];

  const applyEffect = (effectId: string) => {
    // Apply effect logic here
    console.log('Applying effect:', effectId);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Effects</Text>
        <TouchableOpacity onPress={() => dispatch(hideAllPanels())}>
          <Ionicons name="close" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {effectCategories.map((category) => (
          <View key={category.name} style={styles.category}>
            <Text style={styles.categoryTitle}>{category.name}</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.effectsRow}
            >
              {category.effects.map((effect) => (
                <TouchableOpacity
                  key={effect.id}
                  style={styles.effectButton}
                  onPress={() => applyEffect(effect.id)}
                >
                  <View style={styles.effectPreview}>
                    <Ionicons name={effect.icon as any} size={32} color="#ffffff" />
                  </View>
                  <Text style={styles.effectName}>{effect.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        ))}

        {/* AI Effects */}
        <View style={styles.category}>
          <Text style={styles.categoryTitle}>AI Effects</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.effectsRow}
          >
            <TouchableOpacity style={styles.effectButton}>
              <View style={[styles.effectPreview, styles.aiEffect]}>
                <Ionicons name="sparkles" size={32} color="#ffffff" />
              </View>
              <Text style={styles.effectName}>Background Removal</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.effectButton}>
              <View style={[styles.effectPreview, styles.aiEffect]}>
                <Ionicons name="cut" size={32} color="#ffffff" />
              </View>
              <Text style={styles.effectName}>Smart Cut</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.effectButton}>
              <View style={[styles.effectPreview, styles.aiEffect]}>
                <Ionicons name="musical-note" size={32} color="#ffffff" />
              </View>
              <Text style={styles.effectName}>Beat Sync</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 300,
    backgroundColor: '#2a2a2a',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#444444',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  category: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 12,
  },
  effectsRow: {
    flexDirection: 'row',
  },
  effectButton: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  effectPreview: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#667eea',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiEffect: {
    backgroundColor: '#f5576c',
  },
  effectName: {
    color: '#ffffff',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default EffectsPanel;