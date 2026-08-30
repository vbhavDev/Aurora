import { describe, it, expect } from 'vitest';
import { CoordinateMapper } from '../src/core/CoordinateMapper';

describe('CoordinateMapper', () => {
  it('should scale logical coordinates to device pixels based on DPR', () => {
    const mapper = new CoordinateMapper(1920, 1080, 2.0); // 2x Retina display
    const deviceBounds = mapper.toDeviceBounds({ x: 10, y: 20, width: 100, height: 200 });

    expect(deviceBounds).toEqual({
      x: 20,
      y: 40,
      width: 200,
      height: 400,
    });
  });

  it('should perform node viewport visibility culling checks', () => {
    const mapper = new CoordinateMapper(1000, 800, 1.0);

    const insideNode = { id: 'n1', x: 100, y: 100, width: 200, height: 200 };
    const outsideNode = { id: 'n2', x: 2000, y: 500, width: 100, height: 100 };

    expect(mapper.isNodeVisibleInViewport(insideNode)).toBe(true);
    expect(mapper.isNodeVisibleInViewport(outsideNode)).toBe(false);
  });
});
