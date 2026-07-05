export interface IEventBus {
  publish(topic: string, data: any): void;
  subscribe(topic: string, callback: (data: any) => void): () => void;
}
