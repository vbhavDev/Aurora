// src/kernel/KernelBuilder.ts
import { EngineKernel } from './EngineKernel';
import { KernelBuilderError } from './errors/KernelBuilderError';

/**
 * KernelBuilder is responsible for constructing the EngineKernel.
 * It enforces a deterministic construction order and is single-use.
 */
export class KernelBuilder {
  private built: boolean = false;

  // Future configuration methods can be added here (e.g., addProvider)

  /**
   * Builds the EngineKernel. Can only be called once.
   * Subsequent calls will throw KernelBuilderError.
   */
  public build(): EngineKernel {
    if (this.built) {
      throw new KernelBuilderError('KernelBuilder can only be used once.');
    }
    this.built = true;
    // KernelComposition wires all subsystems together.
    const kernel = new EngineKernel();
    return kernel;
  }
}
