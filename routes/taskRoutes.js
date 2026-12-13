/**
 * Task Routes
 * -----------
 * Görevlerle ilgili tüm HTTP endpoint'lerini tanımlar.
 * Middleware'leri (logger, validator) bu katmanda bağlar.
 */

const express = require('express');
const router = express.Router();

const taskController = require('../controllers/taskController');
const { validateCreate, validateUpdate, validateId } = require('../middlewares/validator');

/**
 * @route   GET /tasks
 * @desc    Tüm görevleri listele (filtreleme, arama, sayfalama, sıralama destekli)
 * @query   status, priority, assignee, keyword, page, limit, sort, order
 * @access  Public
 */
router.get('/', taskController.getAllTasks);

/**
 * @route   GET /tasks/search
 * @desc    Anahtar kelime ile görev ara (başlık ve açıklamada)
 * @query   keyword (zorunlu)
 * @access  Public
 */
router.get('/search', taskController.searchTasks);

/**
 * @route   GET /tasks/assignee/:name
 * @desc    Belirli bir atanan kişiye göre görevleri listele
 * @param   name - Atanan kişinin adı
 * @access  Public
 */
router.get('/assignee/:name', taskController.getTasksByAssignee);

/**
 * @route   GET /tasks/:id
 * @desc    ID ile tek bir görev getir
 * @param   id - Görev UUID'si
 * @access  Public
 */
router.get('/:id', validateId, taskController.getTaskById);

/**
 * @route   POST /tasks
 * @desc    Yeni görev oluştur
 * @body    title, description, priority, assignee, status (opsiyonel)
 * @access  Public
 */
router.post('/', validateCreate, taskController.createTask);

/**
 * @route   PUT /tasks/:id
 * @desc    Görev güncelle (tam güncelleme)
 * @param   id - Görev UUID'si
 * @body    title, description, status, priority, assignee (tümü opsiyonel)
 * @access  Public
 */
router.put('/:id', validateId, validateUpdate, taskController.updateTask);

/**
 * @route   DELETE /tasks/:id
 * @desc    Görev sil
 * @param   id - Görev UUID'si
 * @access  Public
 */
router.delete('/:id', validateId, taskController.deleteTask);

module.exports = router;