import { describe, it, expect, vi } from 'vitest';
import { EventBus } from '@aurora/kernel';
import { MockPlatformAdapter } from '../src/mock/MockPlatformAdapter';
import { NativeEventRouter } from '../src/core/NativeEventRouter';

describe('NativeEventRouter Integration', () => {
  it('should forward adapter native events onto central EventBus topics', () => {
    const eventBus = new EventBus();
    const adapter = new MockPlatformAdapter();
    const router = new NativeEventRouter(adapter, eventBus);

    const subscriberSpy = vi.fn();
    eventBus.subscribe('platform:display:metrics_changed', subscriberSpy);

    router.start();

    adapter.setDisplays([
      {
        id: 'new_disp',
        bounds: { x: 0, y: 0, width: 3840, height: 2160 },
        workArea: { x: 0, y: 0, width: 3840, height: 2160 },
        scaleFactor: 2.0,
        isPrimary: true,
      },
    ]);

    expect(subscriberSpy).toHaveBeenCalledTimes(1);
    const eventPacket = subscriberSpy.mock.calls[0][0];
    expect(eventPacket.type).toBe('display:metrics_changed');
    expect(eventPacket.payload.displays[0].id).toBe('new_disp');

    router.stop();
  });
});
