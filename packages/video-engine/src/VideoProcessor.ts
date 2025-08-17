import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { EventEmitter } from 'eventemitter3';
import { Project, VideoClip, AudioClip, ExportSettings } from '@dapcut/core';

export class VideoProcessor extends EventEmitter {
  private ffmpeg: FFmpeg;
  private isLoaded = false;

  constructor() {
    super();
    this.ffmpeg = new FFmpeg();
  }

  async initialize(): Promise<void> {
    if (this.isLoaded) return;

    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.0/dist/umd';
    this.ffmpeg.on('log', ({ message }) => {
      this.emit('log', message);
    });

    this.ffmpeg.on('progress', ({ progress }) => {
      this.emit('progress', progress);
    });

    await this.ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    this.isLoaded = true;
    this.emit('initialized');
  }

  async processVideo(
    inputFile: File,
    operations: VideoOperation[]
  ): Promise<Uint8Array> {
    if (!this.isLoaded) await this.initialize();

    const inputName = 'input.mp4';
    const outputName = 'output.mp4';

    await this.ffmpeg.writeFile(inputName, await fetchFile(inputFile));

    const ffmpegArgs = this.buildFFmpegArgs(inputName, outputName, operations);
    await this.ffmpeg.exec(ffmpegArgs);

    const data = await this.ffmpeg.readFile(outputName);
    return data as Uint8Array;
  }

  async trimVideo(
    inputFile: File,
    startTime: number,
    duration: number
  ): Promise<Uint8Array> {
    return this.processVideo(inputFile, [
      { type: 'trim', startTime, duration }
    ]);
  }

  async changeSpeed(
    inputFile: File,
    speed: number
  ): Promise<Uint8Array> {
    return this.processVideo(inputFile, [
      { type: 'speed', factor: speed }
    ]);
  }

  async addAudio(
    videoFile: File,
    audioFile: File,
    audioVolume = 1.0
  ): Promise<Uint8Array> {
    if (!this.isLoaded) await this.initialize();

    await this.ffmpeg.writeFile('video.mp4', await fetchFile(videoFile));
    await this.ffmpeg.writeFile('audio.mp3', await fetchFile(audioFile));

    await this.ffmpeg.exec([
      '-i', 'video.mp4',
      '-i', 'audio.mp3',
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-filter:a', `volume=${audioVolume}`,
      '-shortest',
      'output.mp4'
    ]);

    const data = await this.ffmpeg.readFile('output.mp4');
    return data as Uint8Array;
  }

  async applyChromaKey(
    inputFile: File,
    keyColor = '#00ff00',
    similarity = 0.3,
    blend = 0.1
  ): Promise<Uint8Array> {
    return this.processVideo(inputFile, [
      { type: 'chromakey', keyColor, similarity, blend }
    ]);
  }

  async addTransition(
    clip1: File,
    clip2: File,
    transitionType: string,
    duration: number
  ): Promise<Uint8Array> {
    if (!this.isLoaded) await this.initialize();

    await this.ffmpeg.writeFile('clip1.mp4', await fetchFile(clip1));
    await this.ffmpeg.writeFile('clip2.mp4', await fetchFile(clip2));

    const transitionFilter = this.getTransitionFilter(transitionType, duration);

    await this.ffmpeg.exec([
      '-i', 'clip1.mp4',
      '-i', 'clip2.mp4',
      '-filter_complex', transitionFilter,
      '-c:v', 'libx264',
      '-c:a', 'aac',
      'output.mp4'
    ]);

    const data = await this.ffmpeg.readFile('output.mp4');
    return data as Uint8Array;
  }

  async exportProject(
    project: Project,
    settings: ExportSettings
  ): Promise<Uint8Array> {
    if (!this.isLoaded) await this.initialize();

    this.emit('exportStarted');

    // Complex filter graph for multi-track composition
    const filterComplex = this.buildFilterComplex(project, settings);
    
    // Write all input files
    for (let i = 0; i < project.videoTracks.length; i++) {
      const clip = project.videoTracks[i];
      const response = await fetch(clip.url);
      const buffer = await response.arrayBuffer();
      await this.ffmpeg.writeFile(`video_${i}.mp4`, new Uint8Array(buffer));
    }

    for (let i = 0; i < project.audioTracks.length; i++) {
      const clip = project.audioTracks[i];
      const response = await fetch(clip.url);
      const buffer = await response.arrayBuffer();
      await this.ffmpeg.writeFile(`audio_${i}.mp3`, new Uint8Array(buffer));
    }

    const resolution = this.getResolution(settings.resolution, settings.customResolution);
    const args = [
      ...this.getInputArgs(project),
      '-filter_complex', filterComplex,
      '-c:v', 'libx264',
      '-c:a', 'aac',
      '-r', settings.frameRate.toString(),
      '-s', `${resolution.width}x${resolution.height}`,
      '-b:v', `${settings.bitrate}k`,
      'output.mp4'
    ];

    await this.ffmpeg.exec(args);

    const data = await this.ffmpeg.readFile('output.mp4');
    this.emit('exportCompleted');
    return data as Uint8Array;
  }

  private buildFFmpegArgs(
    input: string,
    output: string,
    operations: VideoOperation[]
  ): string[] {
    const args = ['-i', input];
    
    operations.forEach(op => {
      switch (op.type) {
        case 'trim':
          args.push('-ss', op.startTime.toString(), '-t', op.duration.toString());
          break;
        case 'speed':
          args.push('-filter:v', `setpts=${1/op.factor}*PTS`);
          if (op.factor !== 1) {
            args.push('-filter:a', `atempo=${op.factor}`);
          }
          break;
        case 'chromakey':
          args.push('-filter:v', `chromakey=${op.keyColor}:${op.similarity}:${op.blend}`);
          break;
      }
    });

    args.push(output);
    return args;
  }

  private getTransitionFilter(type: string, duration: number): string {
    switch (type) {
      case 'fade':
        return `[0:v][1:v]xfade=transition=fade:duration=${duration}:offset=0[v];[0:a][1:a]acrossfade=d=${duration}[a]`;
      case 'wipe':
        return `[0:v][1:v]xfade=transition=wipeleft:duration=${duration}:offset=0[v];[0:a][1:a]acrossfade=d=${duration}[a]`;
      case 'dissolve':
        return `[0:v][1:v]xfade=transition=dissolve:duration=${duration}:offset=0[v];[0:a][1:a]acrossfade=d=${duration}[a]`;
      default:
        return `[0:v][1:v]xfade=transition=fade:duration=${duration}:offset=0[v];[0:a][1:a]acrossfade=d=${duration}[a]`;
    }
  }

  private buildFilterComplex(project: Project, settings: ExportSettings): string {
    // Simplified filter complex - would need more sophisticated logic for real implementation
    const videoInputs = project.videoTracks.map((_, i) => `[${i}:v]`).join('');
    const audioInputs = project.audioTracks.map((_, i) => `[${i}:a]`).join('');
    
    return `${videoInputs}concat=n=${project.videoTracks.length}:v=1:a=0[v];${audioInputs}amix=inputs=${project.audioTracks.length}[a]`;
  }

  private getInputArgs(project: Project): string[] {
    const args: string[] = [];
    
    project.videoTracks.forEach((_, i) => {
      args.push('-i', `video_${i}.mp4`);
    });
    
    project.audioTracks.forEach((_, i) => {
      args.push('-i', `audio_${i}.mp3`);
    });
    
    return args;
  }

  private getResolution(resolution: string, custom?: { width: number; height: number }) {
    if (resolution === 'custom' && custom) {
      return custom;
    }
    
    const resolutions = {
      '720p': { width: 1280, height: 720 },
      '1080p': { width: 1920, height: 1080 },
      '4K': { width: 3840, height: 2160 }
    };
    
    return resolutions[resolution as keyof typeof resolutions] || resolutions['1080p'];
  }
}

interface VideoOperation {
  type: 'trim' | 'speed' | 'chromakey' | 'effect';
  [key: string]: any;
}