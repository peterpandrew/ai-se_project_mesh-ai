import { rateLimit } from 'express-rate-limit';

const isProduction = process.env.NODE_ENV === 'production';
const windowMs = 15 * 60 * 1000;
const tooManyRequestsMessage = {
  success: false,
  data: null,
  error: { message: 'Too many requests, please try again later' },
};

export const loginLimiter = rateLimit({
  windowMs,
  limit: 10,
  skip: () => !isProduction,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: tooManyRequestsMessage,
});

export const registerLimiter = rateLimit({
  windowMs,
  limit: 5,
  skip: () => !isProduction,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: tooManyRequestsMessage,
});
