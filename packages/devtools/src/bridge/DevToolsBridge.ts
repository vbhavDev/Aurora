export type DevToolsChannel = 'inspector' | 'logger' | 'profiler' | 'hotreload' | 'system';

export interface IDevToolsMessage<T = unknown> {
  id: string;
  channel: DevToolsChannel;
  action: string;
  payload: T;
  timestamp: number;
  source?: string;
}

export type MessageHandler<T = unknown> = (message: IDevToolsMessage<T>) => void | Promise<void>;

export class DevToolsBridge {
  private handlers: Map<DevToolsChannel, Set<MessageHandler>> = new Map();
  private connected: boolean = false;
  private messageHistory: IDevToolsMessage[] = [];
  private maxHistorySize: number = 200;

  constructor(maxHistorySize: number = 200) {
    this.maxHistorySize = maxHistorySize;
  }

  public connect(): void {
    this.connected = true;
  }

  public disconnect(): void {
    this.connected = false;
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public onMessage<T = unknown>(channel: DevToolsChannel, handler: MessageHandler<T>): () => void {
    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set());
    }
    const set = this.handlers.get(channel)!;
    set.add(handler as MessageHandler);

    return () => {
      set.delete(handler as MessageHandler);
    };
  }

  public async sendEvent<T = unknown>(
    channel: DevToolsChannel,
    action: string,
    payload: T,
    source: string = 'aurora-runtime'
  ): Promise<IDevToolsMessage<T>> {
    const message: IDevToolsMessage<T> = {
      id: this.generateMessageId(),
      channel,
      action,
      payload,
      timestamp: Date.now(),
      source,
    };

    this.storeHistory(message as IDevToolsMessage);

    const channelHandlers = this.handlers.get(channel);
    if (channelHandlers) {
      for (const handler of channelHandlers) {
        try {
          await handler(message);
        } catch (err) {
          console.error(`DevToolsBridge handler error on channel '${channel}':`, err);
        }
      }
    }

    return message;
  }

  public getHistory(channel?: DevToolsChannel): IDevToolsMessage[] {
    if (!channel) {
      return [...this.messageHistory];
    }
    return this.messageHistory.filter((msg) => msg.channel === channel);
  }

  public clearHistory(): void {
    this.messageHistory = [];
  }

  private storeHistory(msg: IDevToolsMessage): void {
    this.messageHistory.push(msg);
    if (this.messageHistory.length > this.maxHistorySize) {
      this.messageHistory.shift();
    }
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  }
}
