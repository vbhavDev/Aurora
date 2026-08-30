export type LifecycleState =
  | 'Created'
  | 'Initializing'
  | 'Initialized'
  | 'Starting'
  | 'Running'
  | 'Stopping'
  | 'Stopped'
  | 'Failed';

export type LifecycleEvent =
  | 'BeforeInitialize'
  | 'DuringInitialize'
  | 'AfterInitialize'
  | 'BeforeStart'
  | 'DuringStart'
  | 'AfterStart'
  | 'BeforeStop'
  | 'DuringStop'
  | 'AfterStop'
  | 'Failed'
  | 'Shutdown'
  | 'BeforeRecover'
  | 'AfterRecover';

export interface LifecycleContext {
  currentState: LifecycleState;
  previousState: LifecycleState | null;
  transitionCount: number;
  timestamps: {
    created: number;
    lastTransition: number;
    initialized?: number;
    started?: number;
    stopped?: number;
    failed?: number;
    recovered?: number;
  };
  failureReason: Error | null;
}

export type LifecycleHook = () => void | Promise<void>;

export interface ILifecycle {
  /**
   * Returns the current state of the engine.
   */
  getState(): LifecycleState;

  /**
   * Returns the rich diagnostic context of the lifecycle.
   */
  getContext(): Readonly<LifecycleContext>;

  /**
   * Initializes the engine, transitioning state from Created to Initialized.
   */
  initialize(): Promise<void>;

  /**
   * Starts the engine, transitioning state from Initialized to Running.
   */
  start(): Promise<void>;

  /**
   * Stops the engine, transitioning state from Running to Stopped.
   */
  stop(): Promise<void>;

  /**
   * Shuts down the engine. If running, stops it first, then runs final cleanup.
   */
  shutdown(): Promise<void>;

  /**
   * Recovers the engine from a Failed state, resetting it back to Created.
   */
  recover(): Promise<void>;

  /**
   * Returns true if the engine state is Running.
   */
  isRunning(): boolean;

  /**
   * Returns true if the state machine allows transition from the current state to the target state.
   */
  canTransitionTo(state: LifecycleState): boolean;

  /**
   * Returns the failure exception if the engine is in a Failed state, or null.
   */
  getError(): Error | null;

  /**
   * Registers a lifecycle hook callback for a specific lifecycle event.
   * Returns a function that unsubscribes/removes the hook.
   */
  on(event: LifecycleEvent, hook: LifecycleHook): () => void;

  /**
   * Returns a promise that resolves when the engine transitions to the specified state.
   * Rejects immediately if the engine transitions to or is already in a Failed state (unless target is Failed).
   */
  waitFor(state: LifecycleState): Promise<void>;
}
