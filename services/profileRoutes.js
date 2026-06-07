const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');

// Define the 3 required API endpoints
router.post('/analyze/:username', profileController.analyzeProfile);
router.get('/profiles', profileController.getAllProfiles);
router.get('/profiles/:username', profileController.getSingleProfile);

module.exports = router;