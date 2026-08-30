import { IRenderTarget, RenderNode, RenderScene } from '@aurora/contracts';
import { CoordinateMapper } from './CoordinateMapper';

/**
 * Executes canvas node composition drawing passes, z-index sorting, and style applications.
 */
export class CompositionEngine {
  private _coordinateMapper: CoordinateMapper;

  constructor(width: number = 1920, height: number = 1080, pixelRatio: number = 1.0) {
    this._coordinateMapper = new CoordinateMapper(width, height, pixelRatio);
  }

  public updateViewport(width: number, height: number, pixelRatio: number = 1.0): void {
    this._coordinateMapper.updateViewport(width, height, pixelRatio);
  }

  /**
   * Main render pass executing node hierarchy drawing onto target canvas context.
   * Returns total draw calls executed.
   */
  public renderScene(target: IRenderTarget, scene: RenderScene): number {
    let drawCalls = 0;
    const ctx = target.context || target.canvas?.getContext?.('2d');

    // Clear viewport background
    if (ctx && typeof ctx.clearRect === 'function') {
      ctx.clearRect(0, 0, target.width, target.height);
      drawCalls++;
    }

    if (scene.backgroundColor && ctx && typeof ctx.fillRect === 'function') {
      ctx.fillStyle = scene.backgroundColor;
      ctx.fillRect(0, 0, target.width, target.height);
      drawCalls++;
    }

    // Flatten and sort render nodes by zIndex
    const sortedNodes = this.flattenAndSortNodes(scene.rootNodes);

    for (const node of sortedNodes) {
      if (!this._coordinateMapper.isNodeVisibleInViewport(node)) {
        continue;
      }
      drawCalls += this.drawNode(ctx, node);
    }

    return drawCalls;
  }

  private drawNode(ctx: any, node: RenderNode): number {
    let drawCalls = 0;
    if (!ctx) {
      return drawCalls;
    }

    const deviceBounds = this._coordinateMapper.toDeviceBounds(node);

    if (typeof ctx.save === 'function') {
      ctx.save();
    }

    // Apply node opacity
    if (node.style?.opacity !== undefined && ctx.globalAlpha !== undefined) {
      ctx.globalAlpha = node.style.opacity;
    }

    // Draw node background rect
    if (node.style?.backgroundColor && typeof ctx.fillRect === 'function') {
      ctx.fillStyle = node.style.backgroundColor;
      ctx.fillRect(deviceBounds.x, deviceBounds.y, deviceBounds.width, deviceBounds.height);
      drawCalls++;
    }

    // Draw node border
    if (
      node.style?.borderColor &&
      node.style?.borderWidth &&
      typeof ctx.strokeRect === 'function'
    ) {
      ctx.strokeStyle = node.style.borderColor;
      ctx.lineWidth = node.style.borderWidth * this._coordinateMapper.pixelRatio;
      ctx.strokeRect(deviceBounds.x, deviceBounds.y, deviceBounds.width, deviceBounds.height);
      drawCalls++;
    }

    if (typeof ctx.restore === 'function') {
      ctx.restore();
    }

    return drawCalls;
  }

  private flattenAndSortNodes(nodes: RenderNode[]): RenderNode[] {
    const list: RenderNode[] = [];

    const traverse = (nodeList: RenderNode[]) => {
      for (const node of nodeList) {
        list.push(node);
        if (node.children && node.children.length > 0) {
          traverse(node.children);
        }
      }
    };

    traverse(nodes);
    return list.sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
  }
}
