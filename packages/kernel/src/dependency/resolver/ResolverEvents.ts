import { ResolutionContext } from './ResolutionContext';

export interface ResolverEventMap {
  'resolution:start': { token: any; context: ResolutionContext };
  'dependency:resolve': { token: any; context: ResolutionContext };
  'provider:execute': { token: any; context: ResolutionContext };
  'instance:create': { token: any; instance: any; lifetime: string; context: ResolutionContext };
  'singleton:cache': { token: any; instance: any; context: ResolutionContext };
  'cache:hit': { token: any; instance: any; context: ResolutionContext };
  'cache:miss': { token: any; context: ResolutionContext };
  'resolution:success': {
    token: any;
    instance: any;
    durationMs: number;
    context: ResolutionContext;
  };
  'resolution:error': { token: any; error: Error; context: ResolutionContext };
}

export type ResolverEventListener<K extends keyof ResolverEventMap> = (
  data: ResolverEventMap[K]
) => void;

export class ResolverEventEmitter {
  private readonly _listeners = new Map<string, Set<any>>();

  public on<K extends keyof ResolverEventMap>(
    event: K,
    listener: ResolverEventListener<K>
  ): () => void {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event)!.add(listener);
    return () => this.off(event, listener);
  }

  public off<K extends keyof ResolverEventMap>(event: K, listener: ResolverEventListener<K>): void {
    const set = this._listeners.get(event);
    if (set) {
      set.delete(listener);
    }
  }

  public emit<K extends keyof ResolverEventMap>(event: K, data: ResolverEventMap[K]): void {
    const set = this._listeners.get(event);
    if (set) {
      for (const listener of set) {
        try {
          listener(data);
        } catch {
          // Do not crash the resolution process if a listener throws
        }
      }
    }
  }
}
