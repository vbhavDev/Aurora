export type NativeEventType =
  | 'display:added'
  | 'display:removed'
  | 'display:metrics_changed'
  | 'window:resized'
  | 'window:moved'
  | 'window:focused'
  | 'window:blurred'
  | 'window:closed'
  | 'system:theme_changed'
  | 'system:power_state_changed';

export interface INativeEvent<T = any> {
  readonly type: NativeEventType;
  readonly timestamp: number;
  readonly payload: T;
}
