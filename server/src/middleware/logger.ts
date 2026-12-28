import morgan from 'morgan';
import { logger as appLogger } from '../utils/logger.js';

const isProduction = process.env.NODE_ENV === 'production';

export const requestLogger = morgan(
  isProduction ? 'combined' : 'dev',
  { stream: { write: (message) => appLogger.info(message.trim()) } },
);
