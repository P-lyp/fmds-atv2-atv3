import db from '../db/mysql.js';

const SELECT_VEICULO_BASE = `
  SELECT
    v.id,
    v.modelo,
    v.placa,
    v.proprietario_nome AS proprietarioNome,
    v.ano,
    v.quilometragem,
    v.valor_servico AS valorServico,
    DATE_FORMAT(v.data_entrada, '%Y-%m-%d') AS dataEntrada,
    v.tipo_servico_id AS tipoServicoId,
    ts.nome AS tipoServicoNome,
    v.concluido,
    v.cep,
    v.cidade,
    v.uf
  FROM veiculos v
  INNER JOIN tipos_servico ts ON ts.id = v.tipo_servico_id
`;

function formatarVeiculo(row) {
  return {
    id: row.id,
    modelo: row.modelo,
    placa: row.placa,
    proprietarioNome: row.proprietarioNome,
    ano: Number(row.ano),
    quilometragem: Number(row.quilometragem),
    valorServico: Number(row.valorServico),
    dataEntrada: row.dataEntrada,
    tipoServicoId: row.tipoServicoId,
    tipoServicoNome: row.tipoServicoNome,
    concluido: Boolean(row.concluido),
    cep: row.cep || '',
    cidade: row.cidade || '',
    uf: row.uf || '',
  };
}

function validarDadosVeiculo(body) {
  if (!body || typeof body !== 'object') {
    return { erro: 'Corpo da requisição inválido.' };
  }

  const modelo = (body.modelo ?? '').toString().trim();
  const placa = (body.placa ?? '').toString().trim().toUpperCase();
  const proprietarioNome = (body.proprietarioNome ?? body.proprietario_nome ?? '').toString().trim();
  const ano = Number(body.ano);
  const quilometragem = Number(body.quilometragem);
  const valorServico = Number(body.valorServico ?? body.valor_servico);
  const dataEntrada = (body.dataEntrada ?? body.data_entrada ?? '').toString().trim();
  const tipoServicoId = Number(body.tipoServicoId ?? body.tipo_servico_id);
  const concluido = Boolean(body.concluido);
  const cep = (body.cep ?? '').toString().trim();
  const cidade = (body.cidade ?? '').toString().trim();
  const uf = (body.uf ?? '').toString().trim().toUpperCase();

  if (modelo.length < 2) {
    return { erro: 'O modelo precisa ter pelo menos 2 caracteres.' };
  }

  const regexPlaca = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/i;
  if (!regexPlaca.test(placa)) {
    return { erro: 'Placa inválida (ex: ABC-1234 ou ABC1D23).' };
  }

  if (proprietarioNome.length < 3) {
    return { erro: 'O nome do proprietário deve ter pelo menos 3 caracteres.' };
  }

  const anoMax = new Date().getFullYear() + 1;
  if (!Number.isInteger(ano) || ano < 1950 || ano > anoMax) {
    return { erro: `Ano deve ser um inteiro entre 1950 e ${anoMax}.` };
  }

  if (Number.isNaN(quilometragem) || quilometragem < 0) {
    return { erro: 'Quilometragem deve ser um número maior ou igual a zero.' };
  }

  if (Number.isNaN(valorServico) || valorServico < 0) {
    return { erro: 'Valor do serviço deve ser um número maior ou igual a zero.' };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataEntrada)) {
    return { erro: 'Data de entrada inválida (use o formato YYYY-MM-DD).' };
  }

  if (!Number.isInteger(tipoServicoId) || tipoServicoId <= 0) {
    return { erro: 'Selecione um tipo de serviço válido.' };
  }

  if (uf && uf.length !== 2) {
    return { erro: 'UF deve conter 2 caracteres.' };
  }

  return {
    dados: {
      modelo,
      placa,
      proprietarioNome,
      ano,
      quilometragem: Math.trunc(quilometragem),
      valorServico: Number(valorServico.toFixed(2)),
      dataEntrada,
      tipoServicoId,
      concluido: concluido ? 1 : 0,
      cep,
      cidade,
      uf,
    },
  };
}

export const listar = async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.query.busca && req.query.busca.toString().trim() !== '') {
      const termo = `%${req.query.busca.toString().trim()}%`;
      conditions.push('(v.modelo LIKE ? OR v.placa LIKE ? OR v.proprietario_nome LIKE ? OR v.cidade LIKE ?)');
      params.push(termo, termo, termo, termo);
    }

    if (req.query.tipoServicoId !== undefined && req.query.tipoServicoId !== '') {
      const tipoId = Number(req.query.tipoServicoId);
      if (!Number.isInteger(tipoId) || tipoId <= 0) {
        return res.status(400).json({ error: 'Filtro tipoServicoId inválido.' });
      }
      conditions.push('v.tipo_servico_id = ?');
      params.push(tipoId);
    }

    if (req.query.concluido === 'true' || req.query.concluido === '1') {
      conditions.push('v.concluido = 1');
    } else if (req.query.concluido === 'false' || req.query.concluido === '0') {
      conditions.push('v.concluido = 0');
    }

    if (req.query.valorMin !== undefined && req.query.valorMin !== '') {
      const valorMin = Number(req.query.valorMin);
      if (Number.isNaN(valorMin)) {
        return res.status(400).json({ error: 'Filtro valorMin inválido.' });
      }
      conditions.push('v.valor_servico >= ?');
      params.push(valorMin);
    }

    if (req.query.valorMax !== undefined && req.query.valorMax !== '') {
      const valorMax = Number(req.query.valorMax);
      if (Number.isNaN(valorMax)) {
        return res.status(400).json({ error: 'Filtro valorMax inválido.' });
      }
      conditions.push('v.valor_servico <= ?');
      params.push(valorMax);
    }

    if (req.query.dataDe && req.query.dataDe.toString().trim() !== '') {
      conditions.push('v.data_entrada >= ?');
      params.push(req.query.dataDe.toString().trim());
    }

    if (req.query.dataAte && req.query.dataAte.toString().trim() !== '') {
      conditions.push('v.data_entrada <= ?');
      params.push(req.query.dataAte.toString().trim());
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `${SELECT_VEICULO_BASE} ${where} ORDER BY v.data_entrada DESC, v.id DESC`;

    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows.map(formatarVeiculo));
  } catch (error) {
    console.error('Erro ao listar veículos:', error);
    return res.status(500).json({ error: 'Erro ao listar veículos.' });
  }
};

export const buscar = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  try {
    const [rows] = await db.query(`${SELECT_VEICULO_BASE} WHERE v.id = ?`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Veículo não encontrado.' });
    }

    return res.status(200).json(formatarVeiculo(rows[0]));
  } catch (error) {
    console.error('Erro ao buscar veículo:', error);
    return res.status(500).json({ error: 'Erro ao buscar veículo.' });
  }
};

export const cadastrar = async (req, res) => {
  const { erro, dados } = validarDadosVeiculo(req.body);
  if (erro) {
    return res.status(400).json({ error: erro });
  }

  try {
    const [tipos] = await db.query('SELECT id FROM tipos_servico WHERE id = ?', [dados.tipoServicoId]);
    if (tipos.length === 0) {
      return res.status(400).json({ error: 'O tipo de serviço selecionado não existe.' });
    }

    const [resultado] = await db.query(
      `INSERT INTO veiculos
        (modelo, placa, proprietario_nome, ano, quilometragem, valor_servico, data_entrada, tipo_servico_id, concluido, cep, cidade, uf)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.modelo,
        dados.placa,
        dados.proprietarioNome,
        dados.ano,
        dados.quilometragem,
        dados.valorServico,
        dados.dataEntrada,
        dados.tipoServicoId,
        dados.concluido,
        dados.cep,
        dados.cidade,
        dados.uf,
      ]
    );

    const [rows] = await db.query(`${SELECT_VEICULO_BASE} WHERE v.id = ?`, [resultado.insertId]);
    return res.status(201).json(formatarVeiculo(rows[0]));
  } catch (error) {
    console.error('Erro ao cadastrar veículo:', error);
    return res.status(500).json({ error: 'Erro ao cadastrar veículo.' });
  }
};

export const atualizar = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  const { erro, dados } = validarDadosVeiculo(req.body);
  if (erro) {
    return res.status(400).json({ error: erro });
  }

  try {
    const [tipos] = await db.query('SELECT id FROM tipos_servico WHERE id = ?', [dados.tipoServicoId]);
    if (tipos.length === 0) {
      return res.status(400).json({ error: 'O tipo de serviço selecionado não existe.' });
    }

    const [resultado] = await db.query(
      `UPDATE veiculos SET
        modelo = ?,
        placa = ?,
        proprietario_nome = ?,
        ano = ?,
        quilometragem = ?,
        valor_servico = ?,
        data_entrada = ?,
        tipo_servico_id = ?,
        concluido = ?,
        cep = ?,
        cidade = ?,
        uf = ?
       WHERE id = ?`,
      [
        dados.modelo,
        dados.placa,
        dados.proprietarioNome,
        dados.ano,
        dados.quilometragem,
        dados.valorServico,
        dados.dataEntrada,
        dados.tipoServicoId,
        dados.concluido,
        dados.cep,
        dados.cidade,
        dados.uf,
        id,
      ]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Veículo não encontrado.' });
    }

    const [rows] = await db.query(`${SELECT_VEICULO_BASE} WHERE v.id = ?`, [id]);
    return res.status(200).json(formatarVeiculo(rows[0]));
  } catch (error) {
    console.error('Erro ao atualizar veículo:', error);
    return res.status(500).json({ error: 'Erro ao atualizar veículo.' });
  }
};

export const remover = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  try {
    const [resultado] = await db.query('DELETE FROM veiculos WHERE id = ?', [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: 'Veículo não encontrado.' });
    }

    return res.status(200).json({ message: 'Veículo removido com sucesso.' });
  } catch (error) {
    console.error('Erro ao remover veículo:', error);
    return res.status(500).json({ error: 'Erro ao remover veículo.' });
  }
};
