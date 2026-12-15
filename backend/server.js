import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import indexRouter from './index.js';

if (!process.env.JWT_SECRET) {
  console.error('Faltou o JWT_SECRET no arquivo .env (copie o .env.example)');
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());
app.use('/', indexRouter);

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
