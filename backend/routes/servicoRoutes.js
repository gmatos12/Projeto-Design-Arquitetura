const express = require('express');
const router = express.Router();

const servicoController = require('../controllers/servicoController');

router.get('/', servicoController.listarServicos);

module.exports = router;