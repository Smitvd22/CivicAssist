const { Router } = require('express');
const schemeController = require('../controllers/schemeController');

const router = Router();

router.get('/schemes', schemeController.getSchemes);
router.get('/schemes/category/:category', schemeController.getSchemesByCategory);
router.get('/scheme/:id', schemeController.getSchemeById);
router.get('/scheme/:id/similar', schemeController.getSimilarSchemes);
router.post('/scheme/:id/ai-video', schemeController.generateSchemeVideo);
router.post('/notify-users', schemeController.notifyUsers);
router.post('/notify-new-scheme', schemeController.notifyNewScheme);
router.post('/notify-recommendations', schemeController.notifyRecommendations);

module.exports = router;
