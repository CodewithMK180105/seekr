import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { requestLogger } from './middleware/requestLogger.js';
import { httpMetricsMiddleware } from './middleware/metrics.js';
import { errorHandler } from './middleware/errorHandler.js';
import { appRouter } from './routes/index.js';
import { config } from './config/index.js';

export function createApp(): Express {
  const app = express();

  // Basic Security & Headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }) as any
  );

  const corsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      const configured = config.WEB_URL ? config.WEB_URL.replace(/\/+$/, '') : '';
      if (
        normalized === configured ||
        normalized === 'http://localhost:3000' ||
        normalized === 'http://127.0.0.1:3000' ||
        normalized.endsWith('.vercel.app') ||
        process.env.NODE_ENV !== 'production'
      ) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  };

  app.use(cors(corsOptions) as any);
  app.options('*', cors(corsOptions) as any);

  // Parsers & Logging
  app.use(cookieParser() as any);
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(requestLogger);
  app.use(httpMetricsMiddleware);

  // Mount API Routes
  app.use(appRouter);

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
}

export const app = createApp();
