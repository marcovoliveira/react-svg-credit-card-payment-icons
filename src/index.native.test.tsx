import React from 'react';
import { render } from '@testing-library/react';
import * as native from './index.native';
import { AVAILABLE_FORMATS } from '../generated/unifiedIcons';

// Keep the generated Pix components and substitute only the native drawing primitives.
jest.mock('react-native-svg', () => ({
  __esModule: true,
  default: 'svg',
  Path: 'path',
  Rect: 'rect',
}));

describe('React Native Pix support', () => {
  it.each(AVAILABLE_FORMATS)('renders the %s Pix artwork at the requested size', (format) => {
    const Pix = native[format].Pix;
    const { container, rerender } = render(
      <native.PaymentIcon type="Pix" format={format} width={78} />
    );
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '78');
    expect(svg).toHaveAttribute('height', '50');
    expect(svg).toHaveAttribute('viewBox', '0 0 780 500');
    expect(svg?.querySelector('path')).toBeInTheDocument();

    const artwork = svg?.innerHTML;
    rerender(<Pix />);
    expect(container.querySelector('svg')?.innerHTML).toBe(artwork);
  });

  it('lists Pix in Brazil without matching card numbers', () => {
    expect(native.getCardsByCountry('BR', { includeGlobal: false })).toContain('Pix');
    expect(native.getCardLengthRange('Pix')).toBeNull();
    expect(native.getCardType('4242424242424242')).toBe('Visa');
  });
});
