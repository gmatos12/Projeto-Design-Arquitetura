const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');

// Quando acessar GET /api/clientes, chama o controlador de listar
router.get('/', clienteController.listarClientes);

// Quando acessar POST /api/clientes, chama o controlador de adicionar
router.post('/', clienteController.adicionarCliente);

module.exports = router;