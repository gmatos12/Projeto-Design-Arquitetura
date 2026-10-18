const express = require('express');
const router = express.Router();
const agendamentoController = require('../controllers/agendamentoController');

router.get('/', agendamentoController.listarAgendamentos);
router.post('/', agendamentoController.adicionarAgendamento);
router.put('/:id', agendamentoController.editarAgendamento);
router.patch('/:id/status', agendamentoController.atualizarStatusAgendamento);
router.delete('/:id', agendamentoController.excluirAgendamento);

module.exports = router;