import { EventEmitter } from 'eventemitter3';
import { v4 as uuidv4 } from 'uuid';
import { Project, VideoClip, AudioClip, TextClip, ExportSettings } from '../types';

export class ProjectManager extends EventEmitter {
  private currentProject: Project | null = null;
  private history: Project[] = [];
  private historyIndex = -1;

  createProject(name: string, settings: Partial<Project> = {}): Project {
    const project: Project = {
      id: uuidv4(),
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
      duration: 0,
      resolution: '1080p',
      frameRate: 30,
      aspectRatio: '16:9',
      videoTracks: [],
      audioTracks: [],
      textTracks: [],
      settings: {
        backgroundColor: '#000000',
        audioSampleRate: 44100,
        audioBitrate: 128,
        videoBitrate: 5000,
        exportFormat: 'mp4'
      },
      ...settings
    };

    this.currentProject = project;
    this.saveToHistory();
    this.emit('projectCreated', project);
    return project;
  }

  loadProject(project: Project): void {
    this.currentProject = project;
    this.history = [project];
    this.historyIndex = 0;
    this.emit('projectLoaded', project);
  }

  getCurrentProject(): Project | null {
    return this.currentProject;
  }

  addVideoClip(clip: Omit<VideoClip, 'id'>): VideoClip {
    if (!this.currentProject) throw new Error('No active project');
    
    const videoClip: VideoClip = {
      ...clip,
      id: uuidv4()
    };

    this.currentProject.videoTracks.push(videoClip);
    this.updateProjectDuration();
    this.saveToHistory();
    this.emit('clipAdded', videoClip);
    return videoClip;
  }

  addAudioClip(clip: Omit<AudioClip, 'id'>): AudioClip {
    if (!this.currentProject) throw new Error('No active project');
    
    const audioClip: AudioClip = {
      ...clip,
      id: uuidv4()
    };

    this.currentProject.audioTracks.push(audioClip);
    this.updateProjectDuration();
    this.saveToHistory();
    this.emit('clipAdded', audioClip);
    return audioClip;
  }

  addTextClip(clip: Omit<TextClip, 'id'>): TextClip {
    if (!this.currentProject) throw new Error('No active project');
    
    const textClip: TextClip = {
      ...clip,
      id: uuidv4()
    };

    this.currentProject.textTracks.push(textClip);
    this.updateProjectDuration();
    this.saveToHistory();
    this.emit('clipAdded', textClip);
    return textClip;
  }

  updateClip(clipId: string, updates: Partial<VideoClip | AudioClip | TextClip>): void {
    if (!this.currentProject) throw new Error('No active project');

    const updateTrack = (tracks: any[]) => {
      const index = tracks.findIndex(clip => clip.id === clipId);
      if (index !== -1) {
        tracks[index] = { ...tracks[index], ...updates };
        return true;
      }
      return false;
    };

    const updated = updateTrack(this.currentProject.videoTracks) ||
                   updateTrack(this.currentProject.audioTracks) ||
                   updateTrack(this.currentProject.textTracks);

    if (updated) {
      this.updateProjectDuration();
      this.saveToHistory();
      this.emit('clipUpdated', clipId, updates);
    }
  }

  removeClip(clipId: string): void {
    if (!this.currentProject) throw new Error('No active project');

    const removeFromTrack = (tracks: any[]) => {
      const index = tracks.findIndex(clip => clip.id === clipId);
      if (index !== -1) {
        tracks.splice(index, 1);
        return true;
      }
      return false;
    };

    const removed = removeFromTrack(this.currentProject.videoTracks) ||
                   removeFromTrack(this.currentProject.audioTracks) ||
                   removeFromTrack(this.currentProject.textTracks);

    if (removed) {
      this.updateProjectDuration();
      this.saveToHistory();
      this.emit('clipRemoved', clipId);
    }
  }

  undo(): boolean {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.currentProject = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      this.emit('projectChanged', this.currentProject);
      return true;
    }
    return false;
  }

  redo(): boolean {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.currentProject = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
      this.emit('projectChanged', this.currentProject);
      return true;
    }
    return false;
  }

  private updateProjectDuration(): void {
    if (!this.currentProject) return;

    const allClips = [
      ...this.currentProject.videoTracks,
      ...this.currentProject.audioTracks,
      ...this.currentProject.textTracks
    ];

    this.currentProject.duration = Math.max(
      ...allClips.map(clip => clip.endTime || clip.startTime + clip.duration),
      0
    );
    this.currentProject.updatedAt = new Date();
  }

  private saveToHistory(): void {
    if (!this.currentProject) return;

    // Remove any history after current index
    this.history = this.history.slice(0, this.historyIndex + 1);
    
    // Add current state
    this.history.push(JSON.parse(JSON.stringify(this.currentProject)));
    this.historyIndex = this.history.length - 1;

    // Limit history size
    if (this.history.length > 50) {
      this.history.shift();
      this.historyIndex--;
    }
  }

  exportProject(settings: ExportSettings): Promise<Blob> {
    if (!this.currentProject) throw new Error('No active project');
    
    // This would integrate with the video processing engine
    return new Promise((resolve, reject) => {
      this.emit('exportStarted', settings);
      
      // Placeholder for actual export logic
      setTimeout(() => {
        const blob = new Blob(['exported video data'], { type: 'video/mp4' });
        this.emit('exportCompleted', blob);
        resolve(blob);
      }, 1000);
    });
  }
}