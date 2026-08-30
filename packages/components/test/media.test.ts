import { describe, it, expect, beforeEach } from 'vitest';
import { MediaControlsComponent } from '../src/index';

describe('MediaControlsComponent', () => {
  let media: MediaControlsComponent;

  beforeEach(() => {
    media = new MediaControlsComponent(MediaControlsComponent.MANIFEST);
  });

  it('should toggle play/pause state and update volume', () => {
    media.updateMediaState({
      currentTrack: {
        id: 'tr_1',
        title: 'Midnight City',
        artist: 'M83',
        durationMs: 240000,
      },
    });

    expect(media.getMediaState().playbackState).toBe('stopped');
    media.play();
    expect(media.getMediaState().playbackState).toBe('playing');

    const toggled = media.togglePlayPause();
    expect(toggled).toBe('paused');

    media.setVolume(75);
    expect(media.getMediaState().volume).toBe(75);

    const html = media.render();
    expect(html).toContain('Midnight City');
    expect(html).toContain('M83');
  });
});
