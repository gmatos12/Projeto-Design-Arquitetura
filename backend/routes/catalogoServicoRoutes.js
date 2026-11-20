const express = require('express');
const catalogoServicoController = require('../controllers/catalogoServicoController');

const router = express.Router();

router.get('/', catalogoServicoController.listarServicos);
router.post('/', catalogoServicoController.adicionarServico);
router.put('/:id', catalogoServicoController.editarServico);

module.exports = router;
