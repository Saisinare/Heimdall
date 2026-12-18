import { Router } from 'express';
import { logIn, signUp } from '../controllers/authController.js';
import { limitPasswordGuesses, limitSignUps } from '../middleware/rateLimit.js';

const router = Router();

router.post('/signup', limitSignUps, signUp);
router.post('/login', limitPasswordGuesses, logIn);

export default router;
