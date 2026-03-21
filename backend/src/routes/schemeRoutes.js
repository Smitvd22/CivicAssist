const { Router } = require('express');
const schemeController = require('../controllers/schemeController');

const router = Router();

router.get('/schemes', schemeController.getSchemes);
router.get('/schemes/category/:category', schemeController.getSchemesByCategory);
router.get('/scheme/:id', schemeController.getSchemeById);
router.get('/scheme/:id/similar', schemeController.getSimilarSchemes);

module.exports = router;
