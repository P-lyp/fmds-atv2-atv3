import express from 'express';
import { login, registrar, me } from '../controllers/auth.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

router.post('/login', login);
router.post('/registrar', registrar);
router.get('/me', verifyToken, me);

export default router;
