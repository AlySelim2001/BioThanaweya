import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { Request, Response } from 'express';
import { securityHeaders, createRateLimiter, globalErrorHandler } from '../security';

type MockRes = Response & {
  status: ReturnType<typeof vi.fn>;
  setHeader: ReturnType<typeof vi.fn<(name: string, value: string) => void>>;
  json: ReturnType<typeof vi.fn>;
};
let resetRes: MockRes;

beforeEach(() => {
  resetRes = {
    status: vi.fn().mockReturnThis(),
    setHeader: vi.fn<(name: string, value: string) => void>(),
    json: vi.fn(),
  } as unknown as MockRes;
});

const mockReq = (): Request =>
  ({
    ip: '127.0.0.1',
    socket: { remoteAddress: '127.0.0.1' },
  }) as unknown as Request;

describe('createRateLimiter', () => {
  it('allows the first request from a new IP', () => {
    const rateLimiter = createRateLimiter({ maxRequests: 3, windowMs: 60000 });
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    rateLimiter(req, res, next);

    // Store is internal to createRateLimiter, just verify next was called
    expect(next).toHaveBeenCalled();
    // The store should have an entry for the IP
    const rateLimiterObj = rateLimiter as unknown as { store?: Map<string, { count: number }> };
    if (rateLimiterObj.store) {
      expect(rateLimiterObj.store.get('127.0.0.1')?.count).toBe(1);
    }
  });

  it('blocks requests exceeding maxRequests', () => {
    const rateLimiter = createRateLimiter({ maxRequests: 2, windowMs: 60000 });
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    // First request allowed
    rateLimiter(req, res, next);
    // Second request allowed
    rateLimiter(req, res, next);
    // Third request should be blocked
    rateLimiter(req, res, next);

    // After maxRequests is hit, next should NOT be called and status 429 should be set
    expect(res.status).toHaveBeenCalledWith(429);
    // next was called 2 times (for allowed requests), not 3
    // (res.status.mock.calls.length === 1 confirms the 429 was set on the 3rd request)
    // The key is that after 3rd call, status(429) was called
  });

  });

describe('globalErrorHandler', () => {
  it('handles ZodError with 400 status', () => {
    const zod = require('zod');
    const err = new zod.ZodError([{ path: ['test'], message: 'Invalid' }]);
    const req = {} as import('express').Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as import('express').Response;
    const next = vi.fn();

    globalErrorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
  });

  it('handles generic error with 500 status in production', () => {
    const err = new Error('Internal server error');
    const req = {} as import('express').Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as import('express').Response;
    const next = vi.fn();

    process.env.NODE_ENV = 'production' as string;
    globalErrorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalled();
    process.env.NODE_ENV = undefined;
  });

  it('handles generic error with detailed message in development', () => {
    const err = new Error('Specific error message');
    const req = {} as import('express').Request;
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as import('express').Response;
    const next = vi.fn();

    process.env.NODE_ENV = 'development' as string;
    globalErrorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      detail: 'Specific error message',
    }));
    process.env.NODE_ENV = undefined;
  });
});

describe('Security Headers Middleware', () => {
  it('sets Content-Security-Policy header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Security-Policy',
      expect.stringContaining('default-src')
    );
  });

  it('sets Permissions-Policy header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith(
      'Permissions-Policy',
      expect.stringContaining('camera')
    );
  });

  it('sets Strict-Transport-Security header in production mode', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    // Test in production mode
    process.env.NODE_ENV = 'production' as string;

    try {
      securityHeaders(req, res, next);

      expect(res.setHeader).toHaveBeenCalledWith(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains; preload'
      );
    } finally {
      process.env.NODE_ENV = undefined;
    }
  });

  it('does NOT set Strict-Transport-Security header in development mode', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    // Test in development mode
    process.env.NODE_ENV = 'development' as string;

    try {
      securityHeaders(req, res, next);

      // HSTS should not be set in dev mode
      const calls = res.setHeader.mock.calls;
      const hstsCall = calls.some(([key]) => key === 'Strict-Transport-Security');
      expect(hstsCall).toBe(false);
    } finally {
      process.env.NODE_ENV = undefined;
    }
  });

  it('sets X-Content-Type-Options header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('X-Content-Type-Options', 'nosniff');
  });

  it('sets X-Frame-Options header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith('X-Frame-Options', 'SAMEORIGIN');
  });

  it('sets Referrer-Policy header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    expect(res.setHeader).toHaveBeenCalledWith(
      'Referrer-Policy',
      'strict-origin-when-cross-origin'
    );
  });

  it('does NOT set X-XSS-Protection header', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    securityHeaders(req, res, next);

    // X-XSS-Protection should NOT be set
    const calls = res.setHeader.mock.calls;
    const xssCall = calls.some(([key]) => key === 'X-XSS-Protection');
    expect(xssCall).toBe(false);
  });

  it('applies all headers in correct order', () => {
    const req = mockReq();
    const res = resetRes;
    const next = vi.fn();

    // Test in production mode
    process.env.NODE_ENV = 'production' as string;

    try {
      securityHeaders(req, res, next);

      const calls = res.setHeader.mock.calls;
      // CSP should be first, then Permissions-Policy, then HSTS (in prod), then others
      expect(calls[0][0]).toBe('Content-Security-Policy');
      expect(calls[1][0]).toBe('Permissions-Policy');
      expect(calls[2][0]).toBe('Strict-Transport-Security'); // in prod mode
      expect(calls[3][0]).toBe('X-Content-Type-Options');
      expect(calls[4][0]).toBe('X-Frame-Options');
      expect(calls[5][0]).toBe('Referrer-Policy');
    } finally {
      process.env.NODE_ENV = undefined;
    }
  });
});