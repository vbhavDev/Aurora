export interface IService {
  id: string;
  init(): Promise<void>;
  shutdown(): Promise<void>;
}
