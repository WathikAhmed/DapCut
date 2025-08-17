import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProjectsScreenProps {
  navigation: any;
}

const ProjectsScreen: React.FC<ProjectsScreenProps> = ({ navigation }) => {
  const projects = [
    {
      id: '1',
      name: 'Summer Vacation',
      thumbnail: 'https://via.placeholder.com/150x100',
      duration: '2:30',
      lastModified: '2 hours ago',
      resolution: '1080p',
    },
    {
      id: '2',
      name: 'Product Demo',
      thumbnail: 'https://via.placeholder.com/150x100',
      duration: '1:45',
      lastModified: '1 day ago',
      resolution: '4K',
    },
  ];

  const renderProject = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.projectCard}
      onPress={() => navigation.navigate('Editor', { projectId: item.id })}
    >
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      <View style={styles.projectInfo}>
        <Text style={styles.projectName}>{item.name}</Text>
        <Text style={styles.projectDetails}>
          {item.duration} • {item.resolution}
        </Text>
        <Text style={styles.lastModified}>{item.lastModified}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666666" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={projects}
        renderItem={renderProject}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="folder-open" size={64} color="#666666" />
            <Text style={styles.emptyText}>No projects yet</Text>
            <Text style={styles.emptySubtext}>
              Create your first project to get started
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  listContainer: {
    padding: 16,
  },
  projectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  thumbnail: {
    width: 80,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#333333',
  },
  projectInfo: {
    flex: 1,
    marginLeft: 16,
  },
  projectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  projectDetails: {
    fontSize: 14,
    color: '#cccccc',
    marginBottom: 2,
  },
  lastModified: {
    fontSize: 12,
    color: '#888888',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888888',
    marginTop: 8,
    textAlign: 'center',
  },
});

export default ProjectsScreen;