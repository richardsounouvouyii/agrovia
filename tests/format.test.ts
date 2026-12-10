import { describe, expect, it } from 'vitest';
import {
  formatQuantity,
  formatUnitPrice,
  formatXof,
  normalizeBeninPhoneInput,
} from '@/lib/format';

describe('Utilitaires de formatage Agrovia', () => {
  it('formate les montants entiers en FCFA (XOF)', () => {
    const formatted = formatXof(4500).replace(/\u202f|\u00a0/g, ' ');
    expect(formatted).toBe('4 500 FCFA');
  });

  it('formate les prix unitaires explicites', () => {
    const formatted = formatUnitPrice(28000, 'tonne').replace(/\u202f|\u00a0/g, ' ');
    expect(formatted).toBe('28 000 FCFA / tonne');
  });

  it('accorde correctement les quantités et unités', () => {
    expect(formatQuantity(1, 'botte')).toBe('1 botte');
    expect(formatQuantity(85, 'botte')).toBe('85 bottes');
    expect(formatQuantity(12, 'kg')).toBe('12 kg');
  });

  it('normalise un numéro béninois autour de +229 sans imposer un ancien format figé', () => {
    expect(normalizeBeninPhoneInput('01 97 12 34 56')).toBe('+229 01 97 12 34 56');
    expect(normalizeBeninPhoneInput('+229 01 61 00 00 00')).toBe('+229 01 61 00 00 00');
  });
});

