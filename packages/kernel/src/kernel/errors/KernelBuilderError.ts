// src/kernel/errors/KernelBuilderError.ts
export class KernelBuilderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KernelBuilderError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
