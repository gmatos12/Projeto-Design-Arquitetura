const express = require('express');
const router = express.Router();
const agendamentoController = require('../controllers/agendamentoController');

router.get('/', agendamentoController.listarAgendamentos);
router.post('/', agendamentoController.adicionarAgendamento);

module.exports = router;