import { describe, it, expect } from 'vitest';
import { registerSchema, loginSchema, composeEmailSchema } from './index';

describe('validators', () => {
  it('validates register input', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short password', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'short',
      firstName: 'Test',
      lastName: 'User',
    });
    expect(result.success).toBe(false);
  });

  it('validates login input', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('validates compose email', () => {
    const result = composeEmailSchema.safeParse({
      to: [{ address: 'recipient@example.com' }],
      subject: 'Hello',
      bodyHtml: '<p>Hello world</p>',
    });
    expect(result.success).toBe(true);
  });
});
