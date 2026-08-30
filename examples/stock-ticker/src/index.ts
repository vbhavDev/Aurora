import { BaseComponent, IComponentManifest } from '@aurora/sdk';

export interface StockTickerConfig {
  symbol: string;
  refreshIntervalMs: number;
}

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export class StockTickerComponent extends BaseComponent<StockTickerConfig> {
  private currentQuote: StockQuote;

  constructor(manifest: IComponentManifest, initialConfig?: Partial<StockTickerConfig>) {
    super(manifest, initialConfig);
    this.currentQuote = {
      symbol: this.config.symbol || 'AUR',
      price: 150.0,
      change: 2.5,
      changePercent: 1.69,
    };
  }

  protected getDefaultConfig(): StockTickerConfig {
    return {
      symbol: 'AUR',
      refreshIntervalMs: 5000,
    };
  }

  public updateQuote(price: number, change: number): void {
    const changePercent = (change / (price - change)) * 100;
    this.currentQuote = {
      symbol: this.config.symbol,
      price,
      change,
      changePercent: Number(changePercent.toFixed(2)),
    };
  }

  public getQuote(): StockQuote {
    return { ...this.currentQuote };
  }

  public override render(): string {
    const color = this.currentQuote.change >= 0 ? '#10B981' : '#EF4444';
    const sign = this.currentQuote.change >= 0 ? '+' : '';
    return `
      <div class="aurora-stock-ticker" style="padding: 12px; font-family: sans-serif; background: rgba(15, 23, 42, 0.85); border-radius: 8px; color: #F8FAFC;">
        <div style="font-size: 14px; color: #94A3B8; font-weight: 600;">${this.currentQuote.symbol}</div>
        <div style="font-size: 24px; font-weight: 700; margin: 4px 0;">$${this.currentQuote.price.toFixed(2)}</div>
        <div style="font-size: 13px; color: ${color}; font-weight: 600;">
          ${sign}${this.currentQuote.change.toFixed(2)} (${sign}${this.currentQuote.changePercent}%)
        </div>
      </div>
    `;
  }
}
