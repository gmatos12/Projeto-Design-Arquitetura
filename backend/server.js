const express = require('express');
const cors = require('cors'); 

// 1. Importação das Rotas 
const clienteRoutes = require('./routes/clienteRoutes');

const app = express();

// 2. Configurações essenciais (Middlewares)
app.use(cors());
app.use(express.json()); // Permite que o Node entenda JSON do React

// 3. Delegação de Rotas
// Qualquer requisição que chegar em /api/clientes será enviada para o clienteRoutes
app.use('/api/clientes', clienteRoutes);

// 4. Ligando o Servidor 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});