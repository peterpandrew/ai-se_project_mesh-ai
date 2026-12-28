import 'dotenv/config';
import mongoose from 'mongoose';
import { logger } from './utils/logger.js';

const { default: app } = await import('./app.js');
const port = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => {
    logger.info('MongoDB connected');
    app.listen(port, () => logger.info(`Server running on port ${port}`));
  })
  .catch((error: unknown) => {
    logger.error('Connection error', {
      stack:
        error instanceof Error
          ? (error.stack ?? error.message)
          : String(error),
    });
  });
