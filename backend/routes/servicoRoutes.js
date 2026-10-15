const express = require('express');
const router = express.Router();

const servicoController = require('../controllers/servicoController');

router.get('/', servicoController.listarServicos);
router.post('/', servicoController.adicionarServico);
router.put('/:id', servicoController.editarServico);
router.delete('/:id', servicoController.excluirServico);

module.exports = router;