import React from 'react';
import { render } from '@testing-library/react';
import * as native from './index.native';
import * as web from './index';
import PixDefault, { PixLogoIcon } from '../generated/icons-native/vendors/pix';

// Keep the generated Pix components and substitute only the native drawing primitives.
jest.mock('react-native-svg', () => ({
  __esModule: true,
  default: 'svg',
  G: 'g',
  Polygon: 'polygon',
  Path: 'path',
  Rect: 'rect',
}));

describe('React Native Pix support', () => {
  it.each(web.AVAILABLE_FORMATS)('renders the %s Pix artwork at the requested size', (format) => {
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
    rerender(<native.PixIcon format={format} width={78} />);
    expect(container.querySelector('svg')).toHaveAttribute('width', '78');
    expect(container.querySelector('svg')?.innerHTML).toBe(artwork);
    rerender(<Pix />);
    expect(container.querySelector('svg')?.innerHTML).toBe(artwork);
  });

  it('lists Pix in Brazil without matching card numbers', () => {
    expect(native.getCardsByCountry('BR', { includeGlobal: false })).toContain('Pix');
    expect(native.getCardLengthRange('Pix')).toBeNull();
    expect(native.getCardType('4242424242424242')).toBe('Visa');
  });
});

describe('React Native icon exports', () => {
  it('matches the web exports and supported formats', () => {
    expect(Object.keys(native).sort()).toEqual(Object.keys(web).sort());
    expect(native.AVAILABLE_FORMATS).toEqual(web.AVAILABLE_FORMATS);
  });

  it('exports native components from vendor modules', () => {
    expect(PixDefault).toBe(native.flat.Pix);
    expect(PixLogoIcon).toBe(native.logo.Pix);
  });

  it('resolves aliases in the requested format', () => {
    const { container, rerender } = render(<native.logo.AmericanExpress />);
    const expected = container.innerHTML;
    rerender(<native.AmexIcon format="logo" />);
    expect(container.innerHTML).toBe(expected);
  });

  it('selects the same variant through unified and format-specific icons', () => {
    const { container, rerender } = render(<native.logo.Hiper />);
    const expected = container.innerHTML;
    rerender(<native.HipercardIcon format="logo" variant="Hiper" />);
    expect(container.innerHTML).toBe(expected);
    rerender(<native.HipercardLogoIcon variant="Hiper" />);
    expect(container.innerHTML).toBe(expected);
  });
});
