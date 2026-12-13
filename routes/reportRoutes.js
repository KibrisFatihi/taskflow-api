/**
 * Report Routes
 * -------------
 * Raporlama endpoint'lerini tanımlar.
 */

const express = require('express');
const router = express.Router();

const reportController = require('../controllers/reportController');

/**
 * @route   GET /reports/completed
 * @desc    Tamamlanan görevlerin listesi ve sayısı
 * @access  Public
 */
router.get('/completed', reportController.getCompletedTasks);

/**
 * @route   GET /reports/pending
 * @desc    Bekleyen (pending + in-progress) görevlerin listesi ve sayısı
 * @access  Public
 */
router.get('/pending', reportController.getPendingTasks);

/**
 * @route   GET /reports/summary
 * @desc    Genel sistem özeti (dashboard için ideal)
 * @access  Public
 */
router.get('/summary', reportController.getSummary);

module.exports = router;