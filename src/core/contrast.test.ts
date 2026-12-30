import { describe, expect, it } from 'vitest';
import { contrastRatio, readableOn } from './contrast';

describe('contrastRatio', () => {
  it('matches the WCAG reference values in either order', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#ffffff', '#767676')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#123456', '#123456')).toBe(1);
  });
});

describe('readableOn', () => {
  it.each([
    ['#0374B5', '#ffffff'],
    ['#5B8DEF', '#000000'],
    ['#8B5CF6', '#000000'],
    ['#000000', '#ffffff'],
  ])('on %s picks %s', (fill, expected) => {
    expect(readableOn(fill)).toBe(expected);
  });

  it.each(['#777777', '#808080', '#ff0000', '#00ff00', '#0000ff'])('reads at AA on %s', (fill) => {
    expect(contrastRatio(readableOn(fill), fill)).toBeGreaterThanOrEqual(4.5);
  });
});
