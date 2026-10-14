const express = require('express');
const router = express.Router();
const mecanicoController = require('../controllers/mecanicoController');

router.get('/', mecanicoController.listarMecanicos);

router.get('/:id', mecanicoController.buscarMecanico);

router.post('/', mecanicoController.adicionarMecanico);

router.put('/:id', mecanicoController.editarMecanico);

router.delete('/:id', mecanicoController.excluirMecanico);

module.exports = router;