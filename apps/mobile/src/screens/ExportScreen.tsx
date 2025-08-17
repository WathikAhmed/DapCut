import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface ExportScreenProps {
  navigation: any;
}

const ExportScreen: React.FC<ExportScreenProps> = ({ navigation }) => {
  const [selectedResolution, setSelectedResolution] = useState('1080p');
  const [selectedFormat, setSelectedFormat] = useState('mp4');
  const [selectedQuality, setSelectedQuality] = useState('high');
  const [isExporting, setIsExporting] = useState(false);

  const resolutions = [
    { id: '720p', name: '720p HD', size: '1280×720' },
    { id: '1080p', name: '1080p Full HD', size: '1920×1080' },
    { id: '4K', name: '4K Ultra HD', size: '3840×2160' },
  ];

  const formats = [
    { id: 'mp4', name: 'MP4', description: 'Best for sharing' },
    { id: 'mov', name: 'MOV', description: 'Apple format' },
    { id: 'gif', name: 'GIF', description: 'Animated image' },
  ];

  const qualities = [
    { id: 'low', name: 'Low', description: 'Smaller file size' },
    { id: 'medium', name: 'Medium', description: 'Balanced' },
    { id: 'high', name: 'High', description: 'Best quality' },
  ];

  const platforms = [
    { id: 'tiktok', name: 'TikTok', icon: 'logo-tiktok', ratio: '9:16' },
    { id: 'instagram', name: 'Instagram', icon: 'logo-instagram', ratio: '1:1' },
    { id: 'youtube', name: 'YouTube', icon: 'logo-youtube', ratio: '16:9' },
    { id: 'twitter', name: 'Twitter', icon: 'logo-twitter', ratio: '16:9' },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    
    // Simulate export process
    setTimeout(() => {
      setIsExporting(false);
      Alert.alert(
        'Export Complete',
        'Your video has been exported successfully!',
        [
          { text: 'Share', onPress: () => {} },
          { text: 'Save to Gallery', onPress: () => {} },
          { text: 'OK', onPress: () => navigation.goBack() },
        ]
      );
    }, 3000);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Resolution</Text>
        {resolutions.map((resolution) => (
          <TouchableOpacity
            key={resolution.id}
            style={[
              styles.optionCard,
              selectedResolution === resolution.id && styles.selectedCard,
            ]}
            onPress={() => setSelectedResolution(resolution.id)}
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionName}>{resolution.name}</Text>
              <Text style={styles.optionDescription}>{resolution.size}</Text>
            </View>
            {selectedResolution === resolution.id && (
              <Ionicons name="checkmark-circle" size={24} color="#667eea" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Format</Text>
        {formats.map((format) => (
          <TouchableOpacity
            key={format.id}
            style={[
              styles.optionCard,
              selectedFormat === format.id && styles.selectedCard,
            ]}
            onPress={() => setSelectedFormat(format.id)}
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionName}>{format.name}</Text>
              <Text style={styles.optionDescription}>{format.description}</Text>
            </View>
            {selectedFormat === format.id && (
              <Ionicons name="checkmark-circle" size={24} color="#667eea" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quality</Text>
        {qualities.map((quality) => (
          <TouchableOpacity
            key={quality.id}
            style={[
              styles.optionCard,
              selectedQuality === quality.id && styles.selectedCard,
            ]}
            onPress={() => setSelectedQuality(quality.id)}
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionName}>{quality.name}</Text>
              <Text style={styles.optionDescription}>{quality.description}</Text>
            </View>
            {selectedQuality === quality.id && (
              <Ionicons name="checkmark-circle" size={24} color="#667eea" />
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Platform Presets</Text>
        <View style={styles.platformGrid}>
          {platforms.map((platform) => (
            <TouchableOpacity key={platform.id} style={styles.platformCard}>
              <Ionicons name={platform.icon as any} size={32} color="#ffffff" />
              <Text style={styles.platformName}>{platform.name}</Text>
              <Text style={styles.platformRatio}>{platform.ratio}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={styles.exportButton}
        onPress={handleExport}
        disabled={isExporting}
      >
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.exportGradient}
        >
          {isExporting ? (
            <>
              <Ionicons name="hourglass" size={24} color="#ffffff" />
              <Text style={styles.exportText}>Exporting...</Text>
            </>
          ) : (
            <>
              <Ionicons name="download" size={24} color="#ffffff" />
              <Text style={styles.exportText}>Export Video</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#667eea',
    backgroundColor: '#667eea20',
  },
  optionContent: {
    flex: 1,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#cccccc',
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  platformCard: {
    width: '48%',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  platformName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginTop: 8,
  },
  platformRatio: {
    fontSize: 12,
    color: '#cccccc',
    marginTop: 4,
  },
  exportButton: {
    margin: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  exportGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  exportText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginLeft: 8,
  },
});

export default ExportScreen;