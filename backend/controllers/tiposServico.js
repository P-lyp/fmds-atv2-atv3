import db from '../db/mysql.js';

function formatarTipoServico(row) {
  return {
    id: row.id,
    nome: row.nome,
    descricao: row.descricao || '',
    valorBase: Number(row.valor_base ?? 0),
    ativo: Boolean(row.ativo),
  };
}

function validarDadosTipoServico(body) {
  const nome = (body?.nome ?? '').toString().trim();
  const descricao = (body?.descricao ?? '').toString().trim();
  const valorBase = Number(body?.valorBase ?? body?.valor_base ?? 0);
  const ativo = body?.ativo === undefined ? true : Boolean(body.ativo);

  if (nome.length < 2 || nome.length > 100) {
    return { erro: 'O nome do tipo de serviço deve ter entre 2 e 100 caracteres.' };
  }

  if (descricao.length > 255) {
    return { erro: 'A descrição deve ter no máximo 255 caracteres.' };
  }

  if (Number.isNaN(valorBase) || valorBase < 0) {
    return { erro: 'O valor base deve ser um número maior ou igual a zero.' };
  }

  return {
    dados: {
      nome,
      descricao,
      valorBase: Number(valorBase.toFixed(2)),
      ativo: ativo ? 1 : 0,
    },
  };
}

export const listar = async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.query.nome && req.query.nome.toString().trim() !== '') {
      conditions.push('nome LIKE ?');
      params.push(`%${req.query.nome.toString().trim()}%`);
    }

    if (req.query.ativo === 'true' || req.query.ativo === '1') {
      conditions.push('ativo = 1');
    } else if (req.query.ativo === 'false' || req.query.ativo === '0') {
      conditions.push('ativo = 0');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await db.query(
      `SELECT id, nome, descricao, valor_base, ativo FROM tipos_servico ${where} ORDER BY nome ASC`,
      params
    );

    return res.status(200).json(rows.map(formatarTipoServico));
  } catch (error) {
    console.error('Erro ao listar tipos de serviço:', error);
    return res.status(500).json({ error: 'Erro ao listar tipos de serviço.' });
  }
};

export const buscar = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id, nome, descricao, valor_base, ativo FROM tipos_servico WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tipo de serviço não encontrado.' });
    }

    return res.status(200).json(formatarTipoServico(rows[0]));
  } catch (error) {
    console.error('Erro ao buscar tipo de serviço:', error);
    return res.status(500).json({ error: 'Erro ao buscar tipo de serviço.' });
  }
};

export const cadastrar = async (req, res) => {
  const { erro, dados } = validarDadosTipoServico(req.body);
  if (erro) {
    return res.status(400).json({ error: erro });
  }

  try {
    const [resultado] = await db.query(
      'INSERT INTO tipos_servico (nome, descricao, valor_base, ativo) VALUES (?, ?, ?, ?)',
      [dados.nome, dados.descricao, dados.valorBase, dados.ativo]
    );

    const [rows] = await db.query(
      'SELECT id, nome, descricao, valor_base, ativo FROM tipos_servico WHERE id = ?',
      [resultado.insertId]
    );

    return res.status(201).json(formatarTipoServico(rows[0]));
  } catch (error) {
    console.error('Erro ao cadastrar tipo de serviço:', error);
    return res.status(500).json({ error: 'Erro ao cadastrar tipo de serviço.' });
  }
};

export const atualizar = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  const { erro, dados } = validarDadosTipoServico(req.body);
  if (erro) {
    return res.status(400).json({ error: erro });
  }

  try {
    const [resultado] = await db.query(
      'UPDATE tipos_servico SET nome = ?, descricao = ?, valor_base = ?, ativo = ? WHERE id = ?',
      [dados.nome, dados.descricao, dados.valorBase, dados.ativo, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Tipo de serviço não encontrado.' });
    }

    const [rows] = await db.query(
      'SELECT id, nome, descricao, valor_base, ativo FROM tipos_servico WHERE id = ?',
      [id]
    );

    return res.status(200).json(formatarTipoServico(rows[0]));
  } catch (error) {
    console.error('Erro ao atualizar tipo de serviço:', error);
    return res.status(500).json({ error: 'Erro ao atualizar tipo de serviço.' });
  }
};

export const remover = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  try {
    const [vinculados] = await db.query(
      'SELECT COUNT(*) AS total FROM veiculos WHERE tipo_servico_id = ?',
      [id]
    );

    if (vinculados[0].total > 0) {
      return res.status(400).json({
        error: 'Não é possível excluir este tipo de serviço porque há veículos vinculados a ele.',
      });
    }

    const [resultado] = await db.query('DELETE FROM tipos_servico WHERE id = ?', [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Tipo de serviço não encontrado.' });
    }

    return res.status(200).json({ message: 'Tipo de serviço removido com sucesso.' });
  } catch (error) {
    console.error('Erro ao remover tipo de serviço:', error);
    return res.status(500).json({ error: 'Erro ao remover tipo de serviço.' });
  }
};
