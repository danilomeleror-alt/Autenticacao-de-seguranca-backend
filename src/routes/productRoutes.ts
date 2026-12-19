import { Router } from 'express';
import {
  listarProdutos,
  buscarProdutoPorId,
  criarProduto,
  atualizarProduto,
  deletarProduto,
} from '../controllers/productController';
import { verificarToken, apenasAdmin } from '../middlewares/authMiddleware'; // Ajuste o caminho se necessário

const router = Router();

// Rotas Públicas (Qualquer cliente vê o catálogo)
router.get('/produtos', listarProdutos);
router.get('/produtos/:id', buscarProdutoPorId);

// Rotas Protegidas (Somente Admin logado com Token válido)
router.post('/produtos', verificarToken, apenasAdmin, criarProduto);
router.put('/produtos/:id', verificarToken, apenasAdmin, atualizarProduto);
router.delete('/produtos/:id', verificarToken, apenasAdmin, deletarProduto);

export default router;
