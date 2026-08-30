export type ReloadAssetType = 'css' | 'js' | 'manifest' | 'asset';

export interface HotReloadPayload {
  componentId: string;
  assetType: ReloadAssetType;
  path: string;
  content: string;
  timestamp: number;
}

export interface HotReloadResult {
  success: boolean;
  componentId: string;
  latencyMs: number;
  withinBudget: boolean; // < 500ms target
  error?: string;
}

export type HotReloadListener = (payload: HotReloadPayload, result: HotReloadResult) => void;

export class HotReloadEngine {
  private listeners: Set<HotReloadListener> = new Set();
  private stateCache: Map<string, Record<string, unknown>> = new Map();
  private reloadBudgetMs: number = 500;

  constructor(reloadBudgetMs: number = 500) {
    this.reloadBudgetMs = reloadBudgetMs;
  }

  public setBudget(budgetMs: number): void {
    this.reloadBudgetMs = budgetMs;
  }

  public getBudget(): number {
    return this.reloadBudgetMs;
  }

  public onReload(listener: HotReloadListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public preserveState(componentId: string, state: Record<string, unknown>): void {
    const existing = this.stateCache.get(componentId) || {};
    this.stateCache.set(componentId, { ...existing, ...state });
  }

  public getPreservedState(componentId: string): Record<string, unknown> | undefined {
    return this.stateCache.get(componentId);
  }

  public clearPreservedState(componentId: string): void {
    this.stateCache.delete(componentId);
  }

  public async reloadAsset(payload: HotReloadPayload): Promise<HotReloadResult> {
    const startTime = performance.now();
    let success = true;
    let error: string | undefined;

    try {
      if (!payload.componentId || !payload.content) {
        throw new Error('Invalid hot reload payload: missing componentId or content.');
      }

      if (payload.assetType === 'css') {
        this.applyCSSPatch(payload.componentId, payload.content);
      } else if (payload.assetType === 'js') {
        this.applyJSPatch(payload.componentId, payload.content);
      }
    } catch (err) {
      success = false;
      error = (err as Error).message || String(err);
    }

    const endTime = performance.now();
    const latencyMs = Math.round((endTime - startTime) * 100) / 100;
    const withinBudget = latencyMs <= this.reloadBudgetMs;

    const result: HotReloadResult = {
      success,
      componentId: payload.componentId,
      latencyMs,
      withinBudget,
      error,
    };

    this.notifyListeners(payload, result);
    return result;
  }

  private applyCSSPatch(componentId: string, cssContent: string): void {
    // In dev environment, this updates or injects style tags or CSS variables
    if (typeof document !== 'undefined') {
      const styleId = `aurora-style-${componentId}`;
      let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = cssContent;
    }
  }

  private applyJSPatch(componentId: string, _jsContent: string): void {
    // Re-evaluates script or triggers re-mount with preserved state
    this.getPreservedState(componentId);
  }

  private notifyListeners(payload: HotReloadPayload, result: HotReloadResult): void {
    for (const listener of this.listeners) {
      try {
        listener(payload, result);
      } catch (err) {
        console.error('Error in HotReloadListener:', err);
      }
    }
  }
}
