import { Router } from 'express';
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from '../controllers/auth.js';
import {
  loginLimiter,
  registerLimiter,
} from '../middleware/auth-rate-limit.js';

const authRouter = Router();

authRouter.get('/me', getCurrentUser);
authRouter.post('/register', registerLimiter, registerUser);
authRouter.post('/login', loginLimiter, loginUser);

export { authRouter };
