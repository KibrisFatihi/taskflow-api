/**
 * Task Controller
 * ---------------
 * Görevlerle ilgili tüm iş mantığını içerir:
 * - Veri erişimi (JSON dosyası okuma/yazma)
 * - CRUD operasyonları
 * - Filtreleme, arama, sayfalama, sıralama
 */

const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, '..', 'data', 'tasks.json');

/**
 * JSON dosyasından tüm görevleri okur
 * @returns {Promise<Array>} Görev listesi
 */
async function readTasks() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Dosya yoksa veya bozuksa boş dizi döndür
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * Görev listesini JSON dosyasına yazar
 * @param {Array} tasks - Yazılacak görev listesi
 * @returns {Promise<void>}
 */
async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

/**
 * Tüm görevleri getir (filtreleme, arama, sayfalama, sıralama ile)
 * GET /tasks
 * GET /tasks?status=completed&priority=high&page=1&limit=10&sort=createdAt
 * GET /tasks/search?keyword=...
 * GET /tasks/assignee/:name
 */
async function getAllTasks(req, res) {
  try {
    let tasks = await readTasks();

    // ---- FİLTRELEME ----
    // Durum filtresi
    if (req.query.status) {
      tasks = tasks.filter(t => t.status === req.query.status);
    }

    // Öncelik filtresi
    if (req.query.priority) {
      tasks = tasks.filter(t => t.priority === req.query.priority);
    }

    // Atanan kişiye göre filtre (query param olarak da gelebilir)
    if (req.query.assignee) {
      const assigneeLower = req.query.assignee.toLowerCase();
      tasks = tasks.filter(t => t.assignee.toLowerCase() === assigneeLower);
    }

    // ---- ARAMA ----
    // Keyword arama (başlık ve açıklamada)
    if (req.query.keyword) {
      const keyword = req.query.keyword.toLowerCase();
      tasks = tasks.filter(t =>
        t.title.toLowerCase().includes(keyword) ||
        t.description.toLowerCase().includes(keyword)
      );
    }

    // ---- SIRALAMA ----
    const sortBy = req.query.sort || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1; // default: desc (en yeni üstte)

    const validSortFields = ['createdAt', 'title', 'priority', 'status', 'assignee'];
    if (validSortFields.includes(sortBy)) {
      tasks.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        // Tarih alanları için Date karşılaştırması
        if (sortBy === 'createdAt') {
          valA = new Date(valA).getTime();
          valB = new Date(valB).getTime();
        }

        // String alanlar için localeCompare
        if (typeof valA === 'string') {
          return sortOrder * valA.localeCompare(valB);
        }

        return sortOrder * (valA - valB);
      });
    }

    // ---- SAYFALAMA ----
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10)); // max 100
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedTasks = tasks.slice(startIndex, endIndex);

    // Yanıt yapısı
    res.json({
      success: true,
      data: paginatedTasks,
      pagination: {
        currentPage: page,
        limit: limit,
        totalItems: tasks.length,
        totalPages: Math.ceil(tasks.length / limit),
        hasNextPage: endIndex < tasks.length,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('[TaskController] getAllTasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görevler getirilemedi'
    });
  }
}

/**
 * Tek bir görevi ID ile getir
 * GET /tasks/:id
 */
async function getTaskById(req, res) {
  try {
    const tasks = await readTasks();
    const task = tasks.find(t => t.id === req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Görev bulunamadı'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('[TaskController] getTaskById error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görev getirilemedi'
    });
  }
}

/**
 * Yeni görev oluştur
 * POST /tasks
 */
async function createTask(req, res) {
  try {
    const tasks = await readTasks();

    const newTask = {
      id: uuidv4(),
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      status: req.body.status || 'pending', // default: pending
      priority: req.body.priority,
      assignee: req.body.assignee.trim(),
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await writeTasks(tasks);

    res.status(201).json({
      success: true,
      message: 'Görev başarıyla oluşturuldu',
      data: newTask
    });
  } catch (error) {
    console.error('[TaskController] createTask error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görev oluşturulamadı'
    });
  }
}

/**
 * Görev güncelle (tam güncelleme - PUT)
 * PUT /tasks/:id
 */
async function updateTask(req, res) {
  try {
    const tasks = await readTasks();
    const index = tasks.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Görev bulunamadı'
      });
    }

    // Mevcut görev verisi
    const existingTask = tasks[index];

    // Güncellenecek alanları birleştir (sadece gönderilenler güncellenir)
    const updatedTask = {
      ...existingTask,
      title: req.body.title?.trim() ?? existingTask.title,
      description: req.body.description?.trim() ?? existingTask.description,
      status: req.body.status ?? existingTask.status,
      priority: req.body.priority ?? existingTask.priority,
      assignee: req.body.assignee?.trim() ?? existingTask.assignee,
      // createdAt değişmez
      updatedAt: new Date().toISOString()
    };

    tasks[index] = updatedTask;
    await writeTasks(tasks);

    res.json({
      success: true,
      message: 'Görev başarıyla güncellendi',
      data: updatedTask
    });
  } catch (error) {
    console.error('[TaskController] updateTask error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görev güncellenemedi'
    });
  }
}

/**
 * Görev sil
 * DELETE /tasks/:id
 */
async function deleteTask(req, res) {
  try {
    const tasks = await readTasks();
    const index = tasks.findIndex(t => t.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Görev bulunamadı'
      });
    }

    const deletedTask = tasks.splice(index, 1)[0];
    await writeTasks(tasks);

    res.json({
      success: true,
      message: 'Görev başarıyla silindi',
      data: deletedTask
    });
  } catch (error) {
    console.error('[TaskController] deleteTask error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görev silinemedi'
    });
  }
}

/**
 * Atanana göre görevleri getir (alternatif endpoint)
 * GET /tasks/assignee/:name
 */
async function getTasksByAssignee(req, res) {
  try {
    const tasks = await readTasks();
    const assigneeName = req.params.name.toLowerCase();

    const filteredTasks = tasks.filter(t =>
      t.assignee.toLowerCase() === assigneeName
    );

    res.json({
      success: true,
      data: filteredTasks,
      count: filteredTasks.length
    });
  } catch (error) {
    console.error('[TaskController] getTasksByAssignee error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Görevler getirilemedi'
    });
  }
}

/**
 * Anahtar kelime ile arama (alternatif endpoint)
 * GET /tasks/search?keyword=...
 */
async function searchTasks(req, res) {
  try {
    const tasks = await readTasks();
    const keyword = (req.query.keyword || '').toLowerCase();

    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Arama için "keyword" query parametresi gereklidir'
      });
    }

    const results = tasks.filter(t =>
      t.title.toLowerCase().includes(keyword) ||
      t.description.toLowerCase().includes(keyword)
    );

    res.json({
      success: true,
      data: results,
      count: results.length,
      keyword: req.query.keyword
    });
  } catch (error) {
    console.error('[TaskController] searchTasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Arama yapılamadı'
    });
  }
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTasksByAssignee,
  searchTasks
};