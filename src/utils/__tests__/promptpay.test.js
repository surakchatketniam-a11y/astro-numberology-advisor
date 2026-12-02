import { describe, expect, it } from 'vitest';
import {
  crc16Ccitt,
  formatPromptPayTarget,
  generatePromptPayPayload,
} from '../promptpay';

describe('formatPromptPayTarget', () => {
  it('formats 10-digit Thai mobile numbers to 0066 format', () => {
    const t = formatPromptPayTarget('081-190-9554');
    expect(t.subTag).toBe('01');
    expect(t.value).toBe('0066811909554');
    expect(t.display).toBe('081-190-9554');
    expect(t.raw).toBe('0811909554');
  });

  it('rejects invalid PromptPay IDs', () => {
    expect(() => formatPromptPayTarget('12345')).toThrow();
  });
});

describe('generatePromptPayPayload', () => {
  it('generates valid static EMVCo PromptPay payload without amount', () => {
    const payload = generatePromptPayPayload('0811909554');
    expect(payload).toContain('000201010211');
    expect(payload).toContain('A00000067701011101130066811909554');
    expect(payload).toContain('5802TH5303764');
    expect(payload).not.toContain('540'); // no Tag 54 amount
    const body = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(crc).toBe(crc16Ccitt(body));
  });

  it('generates valid dynamic EMVCo PromptPay payload with amount', () => {
    const payload = generatePromptPayPayload('0811909554', 59);
    expect(payload).toContain('000201010212'); // dynamic
    expect(payload).toContain('540559.00');
    const body = payload.slice(0, -4);
    const crc = payload.slice(-4);
    expect(crc).toBe(crc16Ccitt(body));
  });
});
