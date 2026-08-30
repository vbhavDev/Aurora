import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export type PlaybackState = 'playing' | 'paused' | 'stopped';

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  coverArtUrl?: string;
  durationMs: number;
}

export interface MediaState {
  playbackState: PlaybackState;
  currentTrack?: MediaTrack;
  positionMs: number;
  volume: number; // 0 to 100
  isMuted: boolean;
}

export interface MediaConfig {
  showCoverArt: boolean;
  compactMode: boolean;
}

export class MediaControlsComponent extends BaseComponent<MediaConfig> {
  public static readonly MANIFEST: IComponentManifest = {
    id: 'aurora.component.mediacontrols',
    name: 'Media Controls Bar',
    version: '1.0.0',
    description: 'OS-integrated playback controller for music and video streams.',
    author: 'Aurora Team',
    entry: 'src/index.ts',
    dimensions: {
      minWidth: 240,
      minHeight: 90,
      defaultWidth: 340,
      defaultHeight: 120,
    },
    category: 'media',
    permissions: ['media:control'],
  };

  private currentState: MediaState = {
    playbackState: 'stopped',
    positionMs: 0,
    volume: 80,
    isMuted: false,
  };

  protected getDefaultConfig(): MediaConfig {
    return {
      showCoverArt: true,
      compactMode: false,
    };
  }

  public updateMediaState(state: Partial<MediaState>): void {
    this.currentState = {
      ...this.currentState,
      ...state,
    };
  }

  public play(): void {
    this.updateMediaState({ playbackState: 'playing' });
  }

  public pause(): void {
    this.updateMediaState({ playbackState: 'paused' });
  }

  public togglePlayPause(): PlaybackState {
    const nextState: PlaybackState =
      this.currentState.playbackState === 'playing' ? 'paused' : 'playing';
    this.updateMediaState({ playbackState: nextState });
    return nextState;
  }

  public setVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(100, vol));
    this.updateMediaState({ volume: clamped, isMuted: clamped === 0 });
  }

  public seek(positionMs: number): void {
    this.updateMediaState({ positionMs });
  }

  public getMediaState(): MediaState {
    return { ...this.currentState };
  }

  public render(): string {
    const track = this.currentState.currentTrack;
    const isPlaying = this.currentState.playbackState === 'playing';

    if (!track) {
      return `<div class="media-widget stopped">No Track Playing</div>`;
    }

    return [
      `<div class="media-widget ${this.currentState.playbackState}">`,
      `  <div class="track-title">${track.title}</div>`,
      `  <div class="artist">${track.artist}</div>`,
      `  <div class="controls">`,
      `    <button class="btn-prev">⏮</button>`,
      `    <button class="btn-play">${isPlaying ? '⏸' : '▶'}</button>`,
      `    <button class="btn-next">⏭</button>`,
      `  </div>`,
      `</div>`,
    ].join('\n');
  }
}
