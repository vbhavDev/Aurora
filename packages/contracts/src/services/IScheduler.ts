export interface IScheduler {
  schedule(task: () => void, intervalMs: number): () => void;
  delay(task: () => void, delayMs: number): void;
}
