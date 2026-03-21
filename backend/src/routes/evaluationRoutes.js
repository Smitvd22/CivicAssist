const { Router } = require('express');
const evaluationController = require('../controllers/evaluationController');

const router = Router();

router.post('/evaluate', evaluationController.evaluateProfile);

module.exports = router;
