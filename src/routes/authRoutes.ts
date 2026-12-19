import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { cadastrarUsuario, loginUsuario } from '../controllers/authController';
import { buscarEnderecoPorCEP } from '../utils/buscarCep';

const authRoutes = Router();

// Bloqueia ataques de força bruta (máximo 5 tentativas a cada 15 minutos)
const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { erro: 'Muitas tentativas de login. Tente novamente em 15 minutos.' },
});

authRoutes.post('/cadastro', cadastrarUsuario);
authRoutes.post('/login', limiteLogin, loginUsuario);

// Rota para o Front-end buscar a rua assim que o cliente digitar o CEP
authRoutes.get('/cep/:cep', async (req, res) => {
  const endereco = await buscarEnderecoPorCEP(req.params.cep);
  if (!endereco) {
    return res.status(404).json({ erro: 'CEP não encontrado.' });
  }
  return res.json(endereco);
});

export default authRoutes;
