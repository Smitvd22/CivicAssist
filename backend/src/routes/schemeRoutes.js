const { Router } = require('express');
const schemeController = require('../controllers/schemeController');

const router = Router();

router.get('/schemes', schemeController.getSchemes);
router.get('/scheme/:id', schemeController.getSchemeById);

module.exports = router;
