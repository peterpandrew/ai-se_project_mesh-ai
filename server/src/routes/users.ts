import { Router } from 'express';
import { getCurrentUser } from '../controllers/users.js';
import { authenticateToken } from '../middleware/auth.js';

const usersRouter = Router();

usersRouter.use(authenticateToken);
usersRouter.get('/me', getCurrentUser);

export { usersRouter };
