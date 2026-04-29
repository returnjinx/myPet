import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { adminRouter } from './routes/adminRoutes.js';
import { studentRewardRouter } from './routes/studentRewardRoutes.js';
import { studentRouter } from './routes/studentRoutes.js';

const app = express();
const allowedOrigins = env.corsOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      const isLocalDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
      const isConfiguredOrigin = allowedOrigins.includes(origin);

      if (isLocalDevOrigin || isConfiguredOrigin) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    }
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/student', studentRouter);
app.use('/api/student', studentRewardRouter);
app.use('/api/admin', adminRouter);

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({
    message: error.message || '服务器内部错误'
  });
});

app.listen(env.port, () => {
  console.log(`server running at http://localhost:${env.port}`);
});
