export interface VideoClip {
  id: string;
  name: string;
  url: string;
  duration: number;
  startTime: number;
  endTime: number;
  trimStart: number;
  trimEnd: number;
  layer: number;
  effects: Effect[];
  transitions: Transition[];
  volume: number;
  speed: number;
  position: { x: number; y: number };
  scale: number;
  rotation: number;
}

export interface AudioClip {
  id: string;
  name: string;
  url: string;
  duration: number;
  startTime: number;
  endTime: number;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  layer: number;
}

export interface TextClip {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  layer: number;
  style: TextStyle;
  animation: Animation;
  position: { x: number; y: number };
}

export interface Effect {
  id: string;
  type: EffectType;
  name: string;
  parameters: Record<string, any>;
  keyframes: Keyframe[];
}

export interface Transition {
  id: string;
  type: TransitionType;
  duration: number;
  parameters: Record<string, any>;
}

export interface Keyframe {
  time: number;
  value: any;
  easing: EasingType;
}

export interface TextStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  backgroundColor?: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  alignment: 'left' | 'center' | 'right';
  stroke?: {
    color: string;
    width: number;
  };
  shadow?: {
    color: string;
    offset: { x: number; y: number };
    blur: number;
  };
}

export interface Animation {
  type: AnimationType;
  duration: number;
  delay: number;
  easing: EasingType;
  parameters: Record<string, any>;
}

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  duration: number;
  resolution: Resolution;
  frameRate: number;
  aspectRatio: AspectRatio;
  videoTracks: VideoClip[];
  audioTracks: AudioClip[];
  textTracks: TextClip[];
  settings: ProjectSettings;
}

export interface ProjectSettings {
  backgroundColor: string;
  audioSampleRate: number;
  audioBitrate: number;
  videoBitrate: number;
  exportFormat: ExportFormat;
}

export type EffectType = 
  | 'blur' | 'brightness' | 'contrast' | 'saturation' | 'hue'
  | 'chromakey' | 'noise' | 'vignette' | 'sharpen' | 'vintage'
  | 'blackwhite' | 'sepia' | 'invert' | 'pixelate' | 'glitch';

export type TransitionType = 
  | 'fade' | 'dissolve' | 'wipe' | 'slide' | 'zoom' | 'spin'
  | 'push' | 'cover' | 'reveal' | 'iris' | 'clock';

export type AnimationType = 
  | 'fadeIn' | 'fadeOut' | 'slideIn' | 'slideOut' | 'zoomIn' | 'zoomOut'
  | 'rotateIn' | 'rotateOut' | 'bounceIn' | 'bounceOut' | 'typewriter';

export type EasingType = 
  | 'linear' | 'easeIn' | 'easeOut' | 'easeInOut'
  | 'bounceIn' | 'bounceOut' | 'elasticIn' | 'elasticOut';

export type Resolution = '720p' | '1080p' | '4K' | 'custom';
export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3' | 'custom';
export type ExportFormat = 'mp4' | 'mov' | 'avi' | 'webm' | 'gif';

export interface ExportSettings {
  resolution: Resolution;
  customResolution?: { width: number; height: number };
  frameRate: number;
  bitrate: number;
  format: ExportFormat;
  quality: 'low' | 'medium' | 'high' | 'ultra';
  platform?: 'tiktok' | 'instagram' | 'youtube' | 'twitter' | 'custom';
}

export interface Template {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: string;
  platform: string;
  duration: number;
  aspectRatio: AspectRatio;
  placeholders: TemplatePlaceholder[];
}

export interface TemplatePlaceholder {
  id: string;
  type: 'video' | 'image' | 'text' | 'audio';
  position: { x: number; y: number };
  size: { width: number; height: number };
  duration?: number;
  defaultContent?: string;
}