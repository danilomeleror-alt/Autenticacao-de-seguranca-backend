import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
  id: number;
  cargo: string;
}

// Estende o tipo Request do Express para guardar os dados do usuário logado
declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

export function verificarToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: 'Acesso negado. Token não fornecido.' });
  }

  // O formato padrão é "Bearer <token>"
  const [, token] = authHeader.split(' ');

  try {
    const decodificado = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as TokenPayload;

    req.usuario = decodificado;
    return next(); // Pode passar!
  } catch {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

export function apenasAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.usuario || req.usuario.cargo !== 'admin') {
    return res.status(403).json({
      erro: 'Acesso restrito. Apenas administradores têm permissão para esta área.',
    });
  }

  return next(); // É admin, pode passar!
}
