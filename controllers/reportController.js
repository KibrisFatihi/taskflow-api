/**
 * Report Controller
 * ----------------
 * Sistem raporlama endpoint'leri:
 * - Tamamlanan görevler
 * - Bekleyen görevler
 * - Genel sistem özeti (dashboard için ideal)
 */

const fs = require('fs').promises;
const path = require('path');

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
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * Tamamlanan görevleri getir
 * GET /reports/completed
 */
async function getCompletedTasks(req, res) {
  try {
    const tasks = await readTasks();
    const completedTasks = tasks.filter(t => t.status === 'completed');

    res.json({
      success: true,
      data: completedTasks,
      count: completedTasks.length,
      reportType: 'completed'
    });
  } catch (error) {
    console.error('[ReportController] getCompletedTasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Rapor getirilemedi'
    });
  }
}

/**
 * Bekleyen görevleri getir (pending + in-progress)
 * GET /reports/pending
 */
async function getPendingTasks(req, res) {
  try {
    const tasks = await readTasks();
    const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress');

    res.json({
      success: true,
      data: pendingTasks,
      count: pendingTasks.length,
      reportType: 'pending',
      breakdown: {
        pending: tasks.filter(t => t.status === 'pending').length,
        inProgress: tasks.filter(t => t.status === 'in-progress').length
      }
    });
  } catch (error) {
    console.error('[ReportController] getPendingTasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Rapor getirilemedi'
    });
  }
}

/**
 * Genel sistem özeti
 * GET /reports/summary
 */
async function getSummary(req, res) {
  try {
    const tasks = await readTasks();

    // Durum dağılımı
    const statusDistribution = {
      pending: tasks.filter(t => t.status === 'pending').length,
      'in-progress': tasks.filter(t => t.status === 'in-progress').length,
      completed: tasks.filter(t => t.status === 'completed').length
    };

    // Öncelik dağılımı
    const priorityDistribution = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length
    };

    // Atanan kişi başına görev sayısı
    const assigneeStats = {};
    tasks.forEach(task => {
      if (!assigneeStats[task.assignee]) {
        assigneeStats[task.assignee] = { total: 0, pending: 0, 'in-progress': 0, completed: 0 };
      }
      assigneeStats[task.assignee].total++;
      assigneeStats[task.assignee][task.status]++;
    });

    // En eski ve en yeni görev
    const sortedByDate = [...tasks].sort((a, b) =>
      new Date(a.createdAt) - new Date(b.createdAt)
    );

    res.json({
      success: true,
      data: {
        overview: {
          totalTasks: tasks.length,
          ...statusDistribution
        },
        statusDistribution,
        priorityDistribution,
        assigneeStats,
        oldestTask: sortedByDate[0] || null,
        newestTask: sortedByDate[sortedByDate.length - 1] || null,
        generatedAt: new Date().toISOString()
      },
      reportType: 'summary'
    });
  } catch (error) {
    console.error('[ReportController] getSummary error:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası: Özet raporu getirilemedi'
    });
  }
}

module.exports = {
  getCompletedTasks,
  getPendingTasks,
  getSummary
};