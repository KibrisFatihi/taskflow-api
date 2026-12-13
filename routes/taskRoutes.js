// Task Routes - Görev endpoint'lerini tanımlar

const express = require('express');
const router = express.Router();

const taskController = require('../controllers/taskController');
const { validateCreateTask, validateUpdateTask, validateId } = require('../middlewares/validator');

// Tüm görevleri listele (filtreleme, arama, sayfalama, sıralama)
router.get('/', taskController.getAllTasks);

// Anahtar kelime ile ara
router.get('/search', taskController.searchTasks);

// Atanana göre listele
router.get('/assignee/:name', taskController.getTasksByAssignee);

// ID ile tek görev getir
router.get('/:id', validateId, taskController.getTaskById);

// Yeni görev oluştur
router.post('/', validateCreateTask, taskController.createTask);

// Görev güncelle
router.put('/:id', validateId, validateUpdateTask, taskController.updateTask);

// Görev sil
router.delete('/:id', validateId, taskController.deleteTask);

module.exports = router;