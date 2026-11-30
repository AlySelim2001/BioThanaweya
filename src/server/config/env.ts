// This module is imported by client code (src/services/freellmapi.ts), and
// browsers have no global `process` — Vite does not polyfill it. Guarding here
// keeps `process.env` reads working on the server while preventing a
// "process is not defined" ReferenceError that stops the app from mounting.
const env: Record<string, string | undefined> =
  typeof process !== 'undefined' && process.env ? process.env : {};

export const config = {
  port: 3000,
  nodeEnv: env.NODE_ENV || 'development',
  geminiApiKey: env.GEMINI_API_KEY || '',
  isProduction: env.NODE_ENV === 'production',
  maxMemoryLimitMb: 128,
};
