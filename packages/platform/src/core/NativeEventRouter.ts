import { IEventBus, INativeEvent } from '@aurora/contracts';
import { IPlatformAdapter } from './IPlatformAdapter';

/**
 * Bridges low-level platform events from IPlatformAdapter to the Aurora EventBus.
 */
export class NativeEventRouter {
  private _unsubscribeAdapter?: () => void;

  constructor(
    private readonly adapter: IPlatformAdapter,
    private readonly eventBus: IEventBus
  ) {}

  public start(): void {
    if (this._unsubscribeAdapter) {
      return;
    }

    this._unsubscribeAdapter = this.adapter.onNativeEvent((event: INativeEvent) => {
      this.routeEvent(event);
    });
  }

  public stop(): void {
    if (this._unsubscribeAdapter) {
      this._unsubscribeAdapter();
      this._unsubscribeAdapter = undefined;
    }
  }

  private routeEvent(event: INativeEvent): void {
    const topic = `platform:${event.type}`;
    this.eventBus.publish(topic, {
      timestamp: event.timestamp,
      type: event.type,
      payload: event.payload,
    });
  }
}
