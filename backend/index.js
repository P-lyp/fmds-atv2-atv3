import express from 'express';
import authRouter from './routes/auth.js';
import tiposServicoRouter from './routes/tiposServico.js';
import veiculosRouter from './routes/veiculos.js';
import { verifyToken } from './middlewares/auth.js';

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ status: 'API Oficina CarFix no ar' });
});

router.use('/', authRouter);
router.use('/tipos-servico', verifyToken, tiposServicoRouter);
router.use('/veiculos', verifyToken, veiculosRouter);

export default router;
