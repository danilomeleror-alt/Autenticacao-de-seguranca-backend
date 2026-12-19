import { Request, Response } from 'express';
import bcrypt from 'bcrypt'; //Importando o módulo 'bcrypt' para realizar hashing de senhas
import { z } from 'zod'; //Importando o módulo 'zod' para validação de dados
import { pool } from '../config/database'; //Importando a instância do pool de conexões com o banco de dados
import { validarCPF } from '../utils/validarCpf'; //Importando a função para validar CPF
import { buscarEnderecoPorCEP } from '../utils/buscarCep'; //Importando a função para buscar endereço por CEP
import jwt from 'jsonwebtoken'; //Importando o módulo 'jsonwebtoken' para gerar tokens JWT
// 1. Regras rigidas de validação dos dados de entrada

const cadastroSchema = z
    .object({

        nome: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'), //Valida que o nome seja uma string com no mínimo 3 caracteres
        data_nascimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'A data de nascimento deve estar no formato YYYY-MM-DD'), //Valida que a data de nascimento esteja no formato YYYY-MM-DD
        cpf: z.string().refine((val) => validarCPF(val), {
            message: 'CPF inválido', //Valida que o CPF seja válido utilizando a função validarCPF
        
        }),
        telefone: z.string().min(10, 'O telefone deve ter pelo menos 10 dígitos'), //Valida que o telefone tenha no mínimo 10 dígitos
        email: z.string().email('Email inválido').toLowerCase().trim(), //Valida que o email seja válido, converte para minúsculas e remove espaços em branco
        confirmar_email: z.string().email('Email inválido').toLowerCase().trim(), //Valida que a confirmação de email seja válida, converte para minúsculas e remove espaços em branco
        senha: z
         
            .string()
            .min(8, 'A senha deve ter pelo menos 8 caracteres') //Valida que a senha tenha no mínimo 8 caracteres
            .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula') //Valida que a senha contenha pelo menos uma letra maiúscula
            .regex(/[0-9]/, 'A senha deve conter pelo menos um número') //Valida que a senha contenha pelo menos um número
            .regex(/[@$!%*?&]/, 'A senha deve conter pelo menos um caractere especial'), //Valida que a senha contenha pelo menos um caractere especial
        
        confirmar_senha: z.string(), //Valida que a confirmação de senha seja uma string
        cep: z.string().min(8, 'O CEP deve ter pelo menos 8 dígitos'), //Valida que o CEP tenha no mínimo 8 dígitos
        numero: z.string().min(1, 'O número deve ser informado'), //Valida que o número do endereço seja informado
        complemento: z.string().optional(), //Valida que o complemento seja uma string opcional
        aceitou_termos: z.literal(true, {
            message: 'Você deve aceitar os Termos de Uso e de Política de Privacidade. ', //Valida que os termos de uso foram aceitos
        
        }), 
    })

    .refine((dados) => dados.email === dados.confirmar_email, {
        message: 'Os emails informados não são iguais',
        path: ['confirmar_email'],
    })

    .refine((dados) => dados.senha === dados.confirmar_senha, {
        message: 'As senhas informadas não são iguais',
        path: ['confirmar_senha'],
    });

    export async function cadastrarUsuario(req: Request, res: Response) {
    
        try {
            // 2. Valida o corpo da requisição contra as regras acima
            const validacao = cadastroSchema.safeParse(req.body);

            if(!validacao.success) {
                return res.status(400).json({ 
                    erros: 'Dados foram inválidos no cadastro',
                    detalhes: validacao.error.issues.map((issue) => ({
                        campo: issue.path.join('.'),
                        mensagem: issue.message,
                    })), 
                });
            }

            const dados = validacao.data;
            const cpfLimpo = dados.cpf.replace(/\D/g, ''); // Remove qualquer caractere que não seja número do CPF
            const telefoneLimpo = dados.telefone.replace(/\D/g, ''); // Remove qualquer caractere que não seja número do telefone

            // 3. Consulta o endereço automaticamente pelo CEP informado
            const endereco = await buscarEnderecoPorCEP(dados.cep);
    
            if (!endereco) {
    
                return res.status(400).json({ 
                    erro: 'CEP não encontrado. Por favor, Verifique os números digitados e tente novamente.',
                });         
            }

            //4. Verifica no PostgreSQL se o E-mail ou o CPF já estão cadastrados
            const usuarioExistente = await pool.query(
    
                'SELECT id, email, cpf FROM usuarios WHERE email = $1 OR cpf = $2',
                [dados.email, cpfLimpo]
    
            );

            if (usuarioExistente.rows.length > 0) {
    
                return res.status(409).json({
                    erro: 'Já existe uma conta cadastrada com este E-mail ou CPF.',
                });
            }

            //5. Gera o hash da senha utilizando bcrypt
            const senhaHash = await bcrypt.hash(dados.senha, 12); //O número 12 é o custo do hash, quanto maior, mais seguro, mas também mais lento

            //6. Salva o novo cliente no PostgreSQL (cargo padrão sempre será 'cliente')
            const resultado = await pool.query(
                `INSERT INTO usuarios (
                nome, data_nascimento, cpf, telefone, email, senha_hash,
                cep, rua, numero, complemento, bairro, cidade, estado,
                cargo, aceitou_termos, data_aceite_termos
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'cliente', $14, NOW())
                RETURNING id, nome, email, rua, numero, bairro, cidade, estado, criada_em`,
                [
                    dados.nome,
                    dados.data_nascimento,
                    cpfLimpo,
                    telefoneLimpo,
                    dados.email,
                    senhaHash,
                    endereco.cep,
                    endereco.rua,
                    dados.numero,
                    dados.complemento || null,
                    endereco.bairro,
                    endereco.cidade,
                    endereco.estado,
                    dados.aceitou_termos,
                ]
            );

            return res.status(201).json({
                mensagem: 'Cadastro realizado com sucesso!',
                usuario: resultado.rows[0],
            });
    
        } catch (error) {
            console.error('Erro interno ao cadastrar usuário:', error);
    
            return res.status(500).json({
                erro: 'Erro interno do servidor. Por favor, tente novamente mais tarde.',
            });
        }
    }


const loginSchema = z.object({
  email: z.string().email('E-mail inválido.').toLowerCase().trim(),
  senha: z.string().min(1, 'A senha é obrigatória.'),
});

// Função para realizar o login do usuário
export async function loginUsuario(req: Request, res: Response) {
  try {
    const validacao = loginSchema.safeParse(req.body);

    if (!validacao.success) {
      return res.status(400).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const { email, senha } = validacao.data;

    // 1. Busca o usuário pelo e-mail
    const resultado = await pool.query(
      'SELECT id, nome, email, senha_hash, cargo FROM usuarios WHERE email = $1',
      [email]
    );

    const usuario = resultado.rows[0];

    // 2. Se não achar o e-mail, devolve erro genérico (não entrega dica para hackers)
    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    // 3. Compara a senha digitada com o hash único do PostgreSQL
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);

    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    // 4. Gera o Token JWT (válido por 2 horas) ele dá 2 horas de acesso ao usuário, depois disso ele precisa logar novamente para gerar outro token
    const token = jwt.sign(
      { id: usuario.id, cargo: usuario.cargo },
      process.env.JWT_SECRET as string,
      { expiresIn: '2h' }
    );

    return res.json({
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        cargo: usuario.cargo,
      },
    });
  } catch (error) {
    console.error('Erro interno no login:', error);
    return res.status(500).json({ erro: 'Erro interno no servidor ao fazer login.' });
  }
}
