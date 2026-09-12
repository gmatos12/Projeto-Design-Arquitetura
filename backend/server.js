const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('API da Oficina rodando no Docker!');
});

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000');
});