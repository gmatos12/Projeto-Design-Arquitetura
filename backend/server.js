const express = require('express');
const cors = require('cors');

// Importação das Rotas
const clienteRoutes = require('./routes/clienteRoutes');
const agendamentoRoutes = require('./routes/agendamentoRoutes'); // LINHA NOVA
const veiculoRoutes = require('./routes/veiculoRoutes');
const mecanicoRoutes = require('./routes/mecanicoRoutes');
const servicoRoutes = require('./routes/servicoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

//Delegação de Rotas
app.use('/api/clientes', clienteRoutes);
app.use('/api/agendamentos', agendamentoRoutes); // LINHA NOVA
app.use('/api/veiculos', veiculoRoutes);
app.use('/api/mecanicos', mecanicoRoutes);
app.use('/api/servicos', servicoRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});