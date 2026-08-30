import { IDesktopComponent } from '@aurora/contracts';

export class DesktopComponentManager {
  private components: Map<string, IDesktopComponent> = new Map();
  private maxRestartAttempts = 3;

  public registerComponents(components: IDesktopComponent[]): void {
    this.components.clear();
    for (const comp of components) {
      this.components.set(comp.id, {
        ...comp,
        status: 'unmounted',
        restartCount: 0,
      });
    }
  }

  public async mountAll(): Promise<void> {
    for (const comp of this.components.values()) {
      await this.mountComponent(comp.id);
    }
  }

  public async mountComponent(componentId: string): Promise<boolean> {
    const comp = this.components.get(componentId);
    if (!comp) return false;

    comp.status = 'mounting';
    // Simulate container mount setup
    comp.status = 'running';
    return true;
  }

  public async unmountComponent(componentId: string): Promise<boolean> {
    const comp = this.components.get(componentId);
    if (!comp) return false;

    comp.status = 'unmounted';
    return true;
  }

  /**
   * Handle a component crash event. Restarts the crashed container immediately
   * without disrupting other components in the layout.
   */
  public async handleComponentCrash(componentId: string): Promise<boolean> {
    const comp = this.components.get(componentId);
    if (!comp) return false;

    comp.status = 'crashed';
    comp.restartCount += 1;

    if (comp.restartCount > this.maxRestartAttempts) {
      comp.status = 'error';
      return false;
    }

    // Immediate isolated restart
    return await this.mountComponent(componentId);
  }

  public getComponent(componentId: string): IDesktopComponent | undefined {
    return this.components.get(componentId);
  }

  public getAllComponents(): IDesktopComponent[] {
    return Array.from(this.components.values());
  }

  public getRunningComponents(): IDesktopComponent[] {
    return this.getAllComponents().filter((c) => c.status === 'running');
  }
}
