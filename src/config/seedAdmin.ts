import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { pool } from './database';

dotenv.config();

async function criarAdmin() {
  const emailAdmin = process.env.ADMIN_EMAIL;
  const senhaAdmin = process.env.ADMIN_PASSWORD;

  if (!emailAdmin || !senhaAdmin) {
    console.error('❌ Defina ADMIN_EMAIL e ADMIN_PASSWORD no arquivo .env');
    process.exit(1);
  }

  try {
    // 1. Verifica se o Admin já existe
    const existe = await pool.query('SELECT id FROM usuarios WHERE email = $1', [emailAdmin]);

    if (existe.rows.length > 0) {
      // Garante que o cargo seja admin
      await pool.query("UPDATE usuarios SET cargo = 'admin' WHERE email = $1", [emailAdmin]);
      console.log('✅ Conta Admin já existia e foi confirmada com cargo = admin!');
      process.exit(0);
    }

    // 2. Gera o hash seguro da senha do Admin
    const senhaHash = await bcrypt.hash(senhaAdmin, 12);

    // 3. Insere o Admin direto no PostgreSQL
    await pool.query(
      `INSERT INTO usuarios (
        nome, data_nascimento, cpf, telefone, email, senha_hash,
        cep, rua, numero, complemento, bairro, cidade, estado,
        cargo, aceitou_termos, data_aceite_termos
      ) VALUES (
        $1, '1990-01-01', '00000000000', '11999999999', $2, $3,
        '07010001', 'Administração Lingerie Rany', 'S/N', 'Sistema', 'Centro', 'Guarulhos', 'SP',
        'admin', true, NOW()
      )`,
      ['Administrador Lingerie Rany', emailAdmin, senhaHash]
    );

    console.log('👑 Administrador criado com sucesso no PostgreSQL!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar Admin:', error);
    process.exit(1);
  }
}

criarAdmin();
