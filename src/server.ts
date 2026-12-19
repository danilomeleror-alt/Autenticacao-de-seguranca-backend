import express from 'express'; //Importando o módulo 'express' para criar o servidor web e gerenciar rotas e requisições HTTP
import cors from 'cors'; //Importando o módulo 'cors' para habilitar o compartilhamento de recursos entre diferentes origens (Cross-Origin Resource Sharing)
import dotenv from 'dotenv'; //Importando o módulo 'dotenv' para carregar variáveis de ambiente a partir do arquivo .env
import helmet from 'helmet'; //Importando o módulo 'helmet' para adicionar cabeçalhos de segurança HTTP
import { testarConexao} from './config/database';
import authRoutes from './routes/authRoutes'; //Importando as rotas de autenticação do arquivo authRoutes.ts
import productRoutes from './routes/productRoutes'; //Importando as rotas de produtos do arquivo productRoutes.ts

dotenv.config();

const app = express(); //Criando uma instância do aplicativo Express

app.use(helmet()); //Para esconder os cabeçalhos sensiveis do servidor
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://127.0.0.1:5500',
})); //Habilitando o CORS para permitir requisições apenas do front-end especificado na variável de ambiente FRONTEND_URL

app.use(express.json()); //Habilitando o middleware para interpretar requisições com corpo em JSON

// Rotas de autenticação
app.use('/auth', authRoutes); //Registrando as rotas de autenticação no caminho '/auth'

// Rotas de produtos
app.use(productRoutes); //Registrando as rotas de produtos diretamente, sem prefixo, para que as rotas definidas em productRoutes.ts sejam acessíveis diretamente

// Rota de teste para verificar se o servidor está funcionando corretamente
app.get('/teste', (req, res) => {
  res.send('Página de teste aberta! Aperte F12 e vá na aba Console.');
});

const PORT = process.env.PORT || 3000; //Definindo a porta do servidor a partir da variável de ambiente PORT ou usando a porta 3000 como padrão

testarConexao().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor blindado rodando na porta ${PORT}`); //Mensagem de log indicando que o servidor está rodando e em qual porta
        console.log(`🔗 Acesse o servidor em: http://localhost:${PORT}`); //Mensagem de log indicando a URL para acessar o servidor
    });
});