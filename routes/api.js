const express = require('express');
const router = express.Router();

const companiesRoutes = require('./companies');
const jobOffersRoutes = require('./jobOffers');

router.use('/companies', companiesRoutes);
router.use('/job-offers', jobOffersRoutes);

module.exports = router;