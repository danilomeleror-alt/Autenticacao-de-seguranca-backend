import { Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../config/database'; // Ajuste o caminho conforme sua conexão com o Postgres

// Schema de validação com Zod
const produtoSchema = z.object({
  nome: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres').max(150),
  descricao: z.string().optional(),
  preco: z.coerce.number().positive('O preço deve ser maior que zero'),
  categoria: z.string().min(2, 'Categoria obrigatória').max(50),
  tamanhos: z.string().min(1, 'Informe os tamanhos (ex: P, M, G)').max(50),
  cor: z.string().max(50).optional(),
  estoque: z.coerce.number().int().min(0, 'O estoque não pode ser negativo').default(0),
  imagem_url: z.string().url('URL de imagem inválida').optional().or(z.literal('')),
});

// 1. LISTAR TODOS OS PRODUTOS ATIVOS (Rota Pública)
export const listarProdutos = async (req: Request, res: Response) => {
  try {
    const resultado = await pool.query(
      'SELECT * FROM produtos WHERE ativo = true ORDER BY criado_em DESC'
    );
    return res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Erro ao listar produtos:', error);
    return res.status(500).json({ erro: 'Erro interno ao buscar produtos.' });
  }
};

// 2. BUSCAR UM PRODUTO POR ID (Rota Pública)
export const buscarProdutoPorId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query(
      'SELECT * FROM produtos WHERE id = $1 AND ativo = true',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    return res.status(200).json(resultado.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    return res.status(500).json({ erro: 'Erro interno ao buscar produto.' });
  }
};

// 3. CADASTRAR NOVO PRODUTO (Apenas Admin)
export const criarProduto = async (req: Request, res: Response) => {
  try {
    const dados = produtoSchema.parse(req.body);

    const query = `
      INSERT INTO produtos (nome, descricao, preco, categoria, tamanhos, cor, estoque, imagem_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const valores = [
      dados.nome,
      dados.descricao || null,
      dados.preco,
      dados.categoria,
      dados.tamanhos,
      dados.cor || null,
      dados.estoque,
      dados.imagem_url || null,
    ];

    const resultado = await pool.query(query, valores);

    return res.status(201).json({
      mensagem: 'Produto cadastrado com sucesso!',
      produto: resultado.rows[0],
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: error.issues });
    }
    console.error('Erro ao criar produto:', error);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar produto.' });
  }
};

// 4. EDITAR PRODUTO (Apenas Admin)
export const atualizarProduto = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const dados = produtoSchema.parse(req.body);

    const query = `
      UPDATE produtos
      SET nome = $1, descricao = $2, preco = $3, categoria = $4,
          tamanhos = $5, cor = $6, estoque = $7, imagem_url = $8
      WHERE id = $9 AND ativo = true
      RETURNING *
    `;

    const valores = [
      dados.nome,
      dados.descricao || null,
      dados.preco,
      dados.categoria,
      dados.tamanhos,
      dados.cor || null,
      dados.estoque,
      dados.imagem_url || null,
      id,
    ];

    const resultado = await pool.query(query, valores);

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado para atualização.' });
    }

    return res.status(200).json({
      mensagem: 'Produto atualizado com sucesso!',
      produto: resultado.rows[0],
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ erro: 'Dados inválidos', detalhes: error.issues });
    }
    console.error('Erro ao atualizar produto:', error);
    return res.status(500).json({ erro: 'Erro interno ao atualizar produto.' });
  }
};

// 5. EXCLUIR / DESATIVAR PRODUTO (Apenas Admin - Soft Delete)
export const deletarProduto = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'UPDATE produtos SET ativo = false WHERE id = $1 RETURNING id',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }

    return res.status(200).json({ mensagem: 'Produto removido do catálogo com sucesso!' });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    return res.status(500).json({ erro: 'Erro interno ao remover produto.' });
  }
};
