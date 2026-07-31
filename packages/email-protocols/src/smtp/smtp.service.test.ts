import { describe, it, expect } from 'vitest';
import { SmtpService } from '../smtp/smtp.service';

describe('SmtpService', () => {
  it('can be instantiated', () => {
    const service = new SmtpService();
    expect(service).toBeDefined();
  });
});
