import { DisplayViewport, RenderNode } from '@aurora/contracts';

/**
 * Handles device pixel ratio (DPR) scaling and coordinate transformation mappings.
 */
export class CoordinateMapper {
  constructor(
    private _viewportWidth: number,
    private _viewportHeight: number,
    private _pixelRatio: number = 1.0
  ) {}

  public updateViewport(width: number, height: number, pixelRatio: number = 1.0): void {
    this._viewportWidth = width;
    this._viewportHeight = height;
    this._pixelRatio = pixelRatio;
  }

  public get viewportWidth(): number {
    return this._viewportWidth;
  }

  public get viewportHeight(): number {
    return this._viewportHeight;
  }

  public get pixelRatio(): number {
    return this._pixelRatio;
  }

  /**
   * Converts logical scene coordinates to scaled physical device pixel values.
   */
  public toDeviceBounds(node: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): DisplayViewport {
    return {
      x: Math.round(node.x * this._pixelRatio),
      y: Math.round(node.y * this._pixelRatio),
      width: Math.round(node.width * this._pixelRatio),
      height: Math.round(node.height * this._pixelRatio),
    };
  }

  /**
   * Checks whether a render node intersects with the current viewport rect (culling optimization).
   */
  public isNodeVisibleInViewport(node: RenderNode): boolean {
    if (node.x + node.width < 0 || node.x > this._viewportWidth) {
      return false;
    }
    if (node.y + node.height < 0 || node.y > this._viewportHeight) {
      return false;
    }
    return true;
  }
}
