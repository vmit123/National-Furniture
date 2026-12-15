import { Router } from 'express';
import { getUserMe, googleAuth, loginUser, registerUser } from '../controllers/userAuthController.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/google', authLimiter, googleAuth);
router.get('/me', getUserMe);

export default router;
