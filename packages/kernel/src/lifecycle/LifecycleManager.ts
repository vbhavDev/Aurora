import {
  ILifecycle,
  LifecycleState,
  LifecycleEvent,
  LifecycleContext,
  LifecycleHook,
} from '@aurora/contracts';

/**
 * Base error class for all lifecycle management exceptions.
 */
export class LifecycleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LifecycleError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when an invalid state transition is requested.
 */
export class LifecycleTransitionError extends LifecycleError {
  constructor(from: LifecycleState, to: LifecycleState) {
    super(`Invalid lifecycle transition from '${from}' to '${to}'`);
    this.name = 'LifecycleTransitionError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when conflicting transitions are requested concurrently.
 */
export class LifecycleConcurrencyError extends LifecycleError {
  constructor(activeTransition: string, requestedTransition: string) {
    super(
      `Cannot perform transition '${requestedTransition}' while transition '${activeTransition}' is currently in progress`
    );
    this.name = 'LifecycleConcurrencyError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Coordinates the application/engine startup and shutdown lifecycle phases.
 */
export class LifecycleManager implements ILifecycle {
  private context: LifecycleContext;
  private hooks: Map<LifecycleEvent, LifecycleHook[]> = new Map();
  private activeTransition: { type: string; promise: Promise<void> } | null = null;
  private waiters: { state: LifecycleState; resolve: () => void; reject: (err: Error) => void }[] =
    [];

  constructor() {
    this.context = {
      currentState: 'Created',
      previousState: null,
      transitionCount: 0,
      timestamps: {
        created: Date.now(),
        lastTransition: Date.now(),
      },
      failureReason: null,
    };
  }

  /**
   * Returns the current state of the engine.
   */
  getState(): LifecycleState {
    return this.context.currentState;
  }

  /**
   * Returns the rich diagnostic context of the lifecycle as a deeply read-only frozen clone.
   */
  getContext(): Readonly<LifecycleContext> {
    return Object.freeze({
      ...this.context,
      timestamps: Object.freeze({ ...this.context.timestamps }),
    });
  }

  /**
   * Returns the failure exception if the engine is in a Failed state, or null.
   */
  getError(): Error | null {
    return this.context.failureReason;
  }

  /**
   * Returns true if the engine state is Running.
   */
  isRunning(): boolean {
    return this.context.currentState === 'Running';
  }

  /**
   * Returns true if the state machine allows transition from the current state to the target state.
   */
  canTransitionTo(state: LifecycleState): boolean {
    const current = this.context.currentState;

    switch (current) {
      case 'Created':
        return state === 'Initializing';
      case 'Initializing':
        return state === 'Initialized' || state === 'Failed';
      case 'Initialized':
        return state === 'Starting' || state === 'Failed';
      case 'Starting':
        return state === 'Running' || state === 'Failed';
      case 'Running':
        return state === 'Stopping' || state === 'Failed';
      case 'Stopping':
        return state === 'Stopped' || state === 'Failed';
      case 'Stopped':
        return state === 'Initializing' || state === 'Failed';
      case 'Failed':
        // No transitions allowed unless we explicitly recover back to Created
        return state === 'Created';
      default:
        return false;
    }
  }

  /**
   * Registers a lifecycle hook callback for a specific lifecycle event.
   * Returns an unsubscribe function. Prevents duplicate hook registrations.
   */
  on(event: LifecycleEvent, hook: LifecycleHook): () => void {
    if (!this.hooks.has(event)) {
      this.hooks.set(event, []);
    }
    const list = this.hooks.get(event)!;
    if (list.includes(hook)) {
      return () => {
        const index = list.indexOf(hook);
        if (index !== -1) {
          list.splice(index, 1);
        }
      };
    }
    list.push(hook);

    return () => {
      const index = list.indexOf(hook);
      if (index !== -1) {
        list.splice(index, 1);
      }
    };
  }

  /**
   * Returns a promise that resolves when the engine transitions to the specified state.
   * Rejects immediately if the engine transitions to or is already in a Failed state (unless target is Failed).
   */
  waitFor(state: LifecycleState): Promise<void> {
    if (this.context.currentState === state) {
      return Promise.resolve();
    }
    if (this.context.currentState === 'Failed' && state !== 'Failed') {
      return Promise.reject(
        this.context.failureReason || new LifecycleError('Lifecycle is in Failed state')
      );
    }
    return new Promise<void>((resolve, reject) => {
      this.waiters.push({ state, resolve, reject });
    });
  }

  /**
   * Initializes the engine, transitioning state from Created to Initialized.
   */
  initialize(): Promise<void> {
    // 1. Idempotency Check
    if (this.context.currentState === 'Initialized') {
      return Promise.resolve();
    }

    // 2. Concurrency Lock check
    if (this.activeTransition !== null) {
      if (this.activeTransition.type === 'initialize') {
        return this.activeTransition.promise;
      }
      return Promise.reject(
        new LifecycleConcurrencyError(this.activeTransition.type, 'initialize')
      );
    }

    // 3. Validate state transition
    if (!this.canTransitionTo('Initializing')) {
      return Promise.reject(
        new LifecycleTransitionError(this.context.currentState, 'Initializing')
      );
    }

    const promise = (async () => {
      try {
        await this.performInitialize();
      } catch (err: any) {
        const error = err instanceof Error ? err : new Error(String(err));
        await this.handleFailure(error);
        throw error;
      } finally {
        this.activeTransition = null;
      }
    })();

    this.activeTransition = { type: 'initialize', promise };
    return promise;
  }

  /**
   * Starts the engine, transitioning state from Initialized to Running.
   */
  start(): Promise<void> {
    // 1. Idempotency Check
    if (this.context.currentState === 'Running') {
      return Promise.resolve();
    }

    // 2. Concurrency Lock check
    if (this.activeTransition !== null) {
      if (this.activeTransition.type === 'start') {
        return this.activeTransition.promise;
      }
      return Promise.reject(new LifecycleConcurrencyError(this.activeTransition.type, 'start'));
    }

    // 3. Validate state transition
    if (!this.canTransitionTo('Starting')) {
      return Promise.reject(new LifecycleTransitionError(this.context.currentState, 'Starting'));
    }

    const promise = (async () => {
      try {
        await this.performStart();
      } catch (err: any) {
        const error = err instanceof Error ? err : new Error(String(err));
        await this.handleFailure(error);
        throw error;
      } finally {
        this.activeTransition = null;
      }
    })();

    this.activeTransition = { type: 'start', promise };
    return promise;
  }

  /**
   * Stops the engine, transitioning state from Running to Stopped.
   */
  stop(): Promise<void> {
    // 1. Idempotency Check
    if (this.context.currentState === 'Stopped') {
      return Promise.resolve();
    }

    // 2. Concurrency Lock check
    if (this.activeTransition !== null) {
      if (this.activeTransition.type === 'stop') {
        return this.activeTransition.promise;
      }
      return Promise.reject(new LifecycleConcurrencyError(this.activeTransition.type, 'stop'));
    }

    // 3. Validate state transition
    if (!this.canTransitionTo('Stopping')) {
      return Promise.reject(new LifecycleTransitionError(this.context.currentState, 'Stopping'));
    }

    const promise = (async () => {
      try {
        await this.performStop();
      } catch (err: any) {
        const error = err instanceof Error ? err : new Error(String(err));
        await this.handleFailure(error);
        throw error;
      } finally {
        this.activeTransition = null;
      }
    })();

    this.activeTransition = { type: 'stop', promise };
    return promise;
  }

  /**
   * Shuts down the engine. If running, stops it first, then runs final cleanup.
   */
  shutdown(): Promise<void> {
    // 1. Idempotency Check
    if (this.context.currentState === 'Stopped') {
      return Promise.resolve();
    }

    // 2. Concurrency Lock check
    if (this.activeTransition !== null) {
      if (this.activeTransition.type === 'shutdown') {
        return this.activeTransition.promise;
      }
      return Promise.reject(new LifecycleConcurrencyError(this.activeTransition.type, 'shutdown'));
    }

    const promise = (async () => {
      try {
        // If currently running, stop first via the internal stop routine
        if (this.context.currentState === 'Running') {
          await this.performStop();
        }

        // Run final shutdown hooks
        await this.runHooks('Shutdown');

        // Transition to Stopped if not already in Stopped/Failed state
        if (this.context.currentState !== 'Stopped' && this.context.currentState !== 'Failed') {
          this.changeState('Stopped');
        }
      } catch (err: any) {
        const error = err instanceof Error ? err : new Error(String(err));
        await this.handleFailure(error);
        throw error;
      } finally {
        this.activeTransition = null;
      }
    })();

    this.activeTransition = { type: 'shutdown', promise };
    return promise;
  }

  /**
   * Recovers the engine from a Failed state, resetting it back to Created.
   */
  recover(): Promise<void> {
    // 1. Idempotency Check
    if (this.context.currentState === 'Created') {
      return Promise.resolve();
    }

    // 2. Concurrency Lock check
    if (this.activeTransition !== null) {
      if (this.activeTransition.type === 'recover') {
        return this.activeTransition.promise;
      }
      return Promise.reject(new LifecycleConcurrencyError(this.activeTransition.type, 'recover'));
    }

    // 3. Validate state transition
    if (!this.canTransitionTo('Created')) {
      return Promise.reject(new LifecycleTransitionError(this.context.currentState, 'Created'));
    }

    const promise = (async () => {
      try {
        await this.performRecover();
      } finally {
        this.activeTransition = null;
      }
    })();

    this.activeTransition = { type: 'recover', promise };
    return promise;
  }

  /**
   * Internal transition logic for initialization.
   */
  private async performInitialize(): Promise<void> {
    this.changeState('Initializing');
    await this.runHooks('BeforeInitialize');
    await this.runHooks('DuringInitialize');
    await this.runHooks('AfterInitialize');
    this.changeState('Initialized');
  }

  /**
   * Internal transition logic for starting.
   */
  private async performStart(): Promise<void> {
    this.changeState('Starting');
    await this.runHooks('BeforeStart');
    await this.runHooks('DuringStart');
    await this.runHooks('AfterStart');
    this.changeState('Running');
  }

  /**
   * Internal transition logic for stopping.
   */
  private async performStop(): Promise<void> {
    this.changeState('Stopping');
    await this.runHooks('BeforeStop');
    await this.runHooks('DuringStop');
    await this.runHooks('AfterStop');
    this.changeState('Stopped');
  }

  /**
   * Internal transition logic for recovery.
   */
  private async performRecover(): Promise<void> {
    await this.runHooks('BeforeRecover');
    this.context.failureReason = null;
    this.changeState('Created');
    await this.runHooks('AfterRecover');
  }

  /**
   * State machine helper to transition states and update context metadata.
   */
  private changeState(state: LifecycleState) {
    const prev = this.context.currentState;
    this.context.previousState = prev;
    this.context.currentState = state;
    this.context.transitionCount++;

    const now = Date.now();
    this.context.timestamps.lastTransition = now;

    if (state === 'Initialized') this.context.timestamps.initialized = now;
    if (state === 'Running') this.context.timestamps.started = now;
    if (state === 'Stopped') this.context.timestamps.stopped = now;
    if (state === 'Failed') this.context.timestamps.failed = now;
    if (state === 'Created' && prev === 'Failed') this.context.timestamps.recovered = now;

    // Resolve/reject any pending waiters
    const remainingWaiters: typeof this.waiters = [];
    for (const waiter of this.waiters) {
      if (waiter.state === state) {
        waiter.resolve();
      } else if (state === 'Failed' && waiter.state !== 'Failed') {
        waiter.reject(
          this.context.failureReason || new LifecycleError('Lifecycle transitioned to Failed state')
        );
      } else {
        remainingWaiters.push(waiter);
      }
    }
    this.waiters = remainingWaiters;
  }

  /**
   * Error handler helper to transition to Failed and invoke failure hooks.
   */
  private async handleFailure(err: Error) {
    this.context.failureReason = err;
    this.changeState('Failed');
    try {
      await this.runHooks('Failed');
    } catch (hookErr) {
      // Don't let failure hooks crash/swallow the primary initialization/transition error,
      // but log it to stderr for visibility.
      console.error('Error executing Failed lifecycle hooks:', hookErr);
    }
  }

  /**
   * Sequentially runs all registered hooks for a given event.
   */
  private async runHooks(event: LifecycleEvent): Promise<void> {
    const list = this.hooks.get(event);
    if (!list) return;

    for (const hook of list) {
      await hook();
    }
  }
}
