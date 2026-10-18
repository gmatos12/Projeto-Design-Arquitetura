const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');

// Quando acessar GET /api/clientes, chama o controlador de listar
router.get('/', clienteController.listarClientes);

router.post('/', clienteController.adicionarCliente);
router.put('/:id', clienteController.editarCliente);
router.delete('/:id', clienteController.excluirCliente);

module.exports = router;