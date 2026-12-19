import { Pool } from 'pg'; //Importando o módulo 'pg' para criar uma conexão com o banco de dados PostgreSQL
import dotenv from 'dotenv'; //Importando o módulo 'dotenv' para carregar variáveis de ambiente a partir do arquivo .env

dotenv.config(); //Carregando as variáveis de ambiente do arquivo .env

export const pool = new Pool({
    host: process.env.DB_HOST, //Obtendo o host do banco de dados a partir da variável de ambiente DB_HOST  
    port: Number(process.env.DB_PORT), //Obtendo a porta do banco de dados a partir da variável de ambiente DB_PORT e convertendo para número
    user: process.env.DB_USER, //Obtendo o usuário do banco de dados a partir da variável de ambiente DB_USER
    password: process.env.DB_PASSWORD, //Obtendo a senha do banco de dados a partir da variável de ambiente DB_PASSWORD
    database: process.env.DB_NAME, //Obtendo o nome do banco de dados a partir da variável de ambiente DB_NAME
});

// Função para testar a conexão com o banco de dados
export async function testarConexao() {
    try {
        const client = await pool.connect(); //Tentando conectar ao banco de dados
        console.log('✅ Conectado ao PostgreSQL com sucesso!'); //Mensagem de sucesso caso a conexão seja bem-sucedida
        client.release(); //Liberando o cliente após a conexão
    
    } catch (error) {
        console.error('❌ Erro ao conectar ao PostgreSQL:', error); //Mensagem de erro caso a conexão falhe
        process.exit(1); //Encerra o servidor se não houver banco
    }
}