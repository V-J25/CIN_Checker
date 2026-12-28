import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import validateRoutes from './routes/validateRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());

  const allowedOrigin =
    process.env.FRONTEND_URL ?? process.env.CORS_ORIGIN ?? 'https://YOUR_FRONTEND_URL';
  app.use(
    cors({
      origin: allowedOrigin.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '250kb' }));
  app.use('/api', apiRateLimiter, validateRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found', message: 'API route not found.' });
  });

  app.use(errorHandler);
  return app;
}
