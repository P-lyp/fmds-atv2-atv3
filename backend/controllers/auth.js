import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db/mysql.js';

export const login = async (req, res) => {
  const body = req.body || {};
  const email = (body.email ?? body.user ?? '').toString().trim().toLowerCase();
  const senha = (body.senha ?? body.pass ?? '').toString();

  if (!email || !senha) {
    return res.status(400).json({ error: 'Informe o e-mail e a senha.' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id, nome, email, senha FROM usuarios WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    const usuario = rows[0];
    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    const payload = {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    return res.status(200).json({
      token,
      usuario: payload,
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro interno ao realizar login.' });
  }
};

export const registrar = async (req, res) => {
  const body = req.body || {};
  const nome = (body.nome ?? '').toString().trim();
  const email = (body.email ?? '').toString().trim().toLowerCase();
  const senha = (body.senha ?? '').toString();

  if (nome.length < 2) {
    return res.status(400).json({ error: 'O nome deve ter pelo menos 2 caracteres.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Informe um e-mail válido.' });
  }

  if (senha.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  try {
    const [existente] = await db.query(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [email]
    );

    if (existente.length > 0) {
      return res.status(400).json({ error: 'Já existe um usuário cadastrado com este e-mail.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await db.query(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, senhaHash]
    );

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      usuario: {
        id: resultado.insertId,
        nome,
        email,
      },
    });
  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    return res.status(500).json({ error: 'Erro interno ao cadastrar usuário.' });
  }
};

export const me = async (req, res) => {
  return res.status(200).json({ usuario: req.usuario });
};
