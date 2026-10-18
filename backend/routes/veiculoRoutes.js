const express = require('express');
const router = express.Router();
const veiculoController = require('../controllers/veiculoController');

router.get('/', veiculoController.listarVeiculos);
router.post('/', veiculoController.adicionarVeiculo);
router.put('/:id', veiculoController.editarVeiculo);
router.delete('/:id', veiculoController.excluirVeiculo);

module.exports = router;
