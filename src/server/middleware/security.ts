import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

// Security Headers Middleware
export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  // Content Security Policy - restrict to same origin, data:, for WebView, and https for APIs
  res.setHeader('Content-Security-Policy',
    "default-src 'self' data: https:; " +
    "style-src 'self' 'unsafe-inline'; " +
    "script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https: wss:; " +
    "font-src 'self'; " +
    "frame-src 'self' https://www.google.com/recaptcha/; " +
    "object-src 'none';"
  );
  // Permissions Policy - control browser features
  res.setHeader('Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=()'
  );
  // HSTS - only enable in production over HTTPS
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  // X-XSS-Protection removed - replaced by Content-Security-Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

// In-Memory Rate Limiter with sliding window and automatic memory pruning (crucial for Termux)
interface RateRecord {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: { maxRequests: number; windowMs: number }) {
  const store = new Map<string, RateRecord>();

  // Prune expired entries every minute to prevent memory leak on smartphone
  setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of store.entries()) {
      if (now > record.resetAt) {
        store.delete(ip);
      }
    }
  }, 60000).unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const record = store.get(clientIp);

    if (!record || now > record.resetAt) {
      store.set(clientIp, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    if (record.count >= options.maxRequests) {
      const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
      res.setHeader('Retry-After', retryAfterSec.toString());
      res.status(429).json({
        type: 'https://tools.ietf.org/html/rfc6585#section-4',
        title: 'Too Many Requests',
        status: 429,
        detail: `Rate limit exceeded. Please wait ${retryAfterSec} seconds before retrying.`,
      });
      return;
    }

    record.count += 1;
    next();
  };
}

// RFC 7807 Centralized Error Handler Middleware
export function globalErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      type: 'https://tools.ietf.org/html/rfc7231#section-6.5.1',
      title: 'Bad Request - Validation Error',
      status: 400,
      errors: (err.issues || []).map((e) => ({
        path: Array.isArray(e.path) ? e.path.join('.') : String(e.path),
        message: e.message,
      })),
    });
    return;
  }

  const statusCode = (err as { statusCode?: number; status?: number }).statusCode || (err as { statusCode?: number; status?: number }).status || 500;
  const isProd = process.env.NODE_ENV === 'production';

  // Safely extract title and detail
  const title = (err as { name?: string }).name || 'Internal Server Error';
  const detail = isProd ? 'An unexpected system error occurred.' : (err as Error).message || 'Unknown error';

  res.status(statusCode).json({
    type: 'https://tools.ietf.org/html/rfc7231#section-6.6.1',
    title,
    status: statusCode,
    detail,
  });
}
