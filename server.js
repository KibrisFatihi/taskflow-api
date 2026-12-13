/**
 * TASKFLOW API - Server Entry Point
 * ----------------------------------
 * Express uygulamasının başlatıldığı, middleware zincirinin kurulduğu,
 * route'ların bağlandığı ve sunucunun dinlemeye başlandığı ana dosya.
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

// ---- YEREL MODÜLLER ----
const logger = require('./middlewares/logger');
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

// ---- UYGULAMA KURULUMU ----
const app = express();
const PORT = process.env.PORT || 3000;

// ---- GLOBAL MIDDLEWARE'LER ----

// JSON body parser (Express 4.16+ built-in)
app.use(express.json({ limit: '10kb' })); // 10KB limit untuk güvenlik

// URL-encoded parser (form verileri için)
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Logger middleware (tüm istekler için)
app.use(logger);

// Güvenlik başlıkları (basit koruma)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Powered-By', 'Taskflow API');
  next();
});

// ---- STATIC DOSYALAR (Opsiyonel - API dokümantasyonu için) ----
// app.use(express.static(path.join(__dirname, 'public')));

// ---- ROUTE BAĞLAMALARI ----

// Ana endpoint - API bilgisi
app.get('/', (req, res) => {
  res.json({
    name: 'Taskflow API',
    version: '1.0.0',
    description: 'Görev ve Proje Yönetim Sistemi REST API',
    documentation: '/api-docs', // Swagger/OpenAPI eklenirse
    endpoints: {
      tasks: {
        base: '/tasks',
        list: 'GET /tasks',
        search: 'GET /tasks/search?keyword=...',
        byAssignee: 'GET /tasks/assignee/:name',
        getById: 'GET /tasks/:id',
        create: 'POST /tasks',
        update: 'PUT /tasks/:id',
        delete: 'DELETE /tasks/:id'
      },
      reports: {
        base: '/reports',
        completed: 'GET /reports/completed',
        pending: 'GET /reports/pending',
        summary: 'GET /reports/summary'
      }
    },
    queryParameters: {
      tasks: {
        filter: ['status', 'priority', 'assignee'],
        search: ['keyword'],
        pagination: ['page', 'limit'],
        sorting: ['sort', 'order']
      }
    }
  });
});

// Task routes
app.use('/tasks', taskRoutes);

// Report routes
app.use('/reports', reportRoutes);

// ---- 404 HANDLER (Tanım olmayan route'lar) ----
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`,
    suggestion: 'Mevcut endpoint\'ler için GET / isteği yapın'
  });
});

// ---- GLOBAL ERROR HANDLER ----
app.use((err, req, res, next) => {
  console.error('\x1b[31m[GLOBAL ERROR]\x1b[0m', err.stack || err.message);

  // JSON parse hatası
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz JSON formatı'
    });
  }

  // Genel hata
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'İç sunucu hatası',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ---- SUNUCU BAŞLATMA ----
function startServer() {
  // Logs klasörü yoksa oluştur
  const logsDir = path.join(__dirname, 'logs');
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }

  // Data klasörü yoksa oluştur
  const dataDir = path.join(__dirname, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // tasks.json yoksa oluştur
  const tasksFile = path.join(dataDir, 'tasks.json');
  if (!fs.existsSync(tasksFile)) {
    fs.writeFileSync(tasksFile, '[]', 'utf-8');
  }

  const server = app.listen(PORT, () => {
    console.log('\x1b[32m╔══════════════════════════════════════════════════════════════╗\x1b[0m');
    console.log('\x1b[32m║                    TASKFLOW API v1.0.0                        ║\x1b[0m');
    console.log('\x1b[32m╠══════════════════════════════════════════════════════════════╣\x1b[0m');
    console.log('\x1b[32m║\x1b[0m  Server running at \x1b[36mhttp://localhost:' + PORT + '\x1b[0m');
    console.log('\x1b[32m║\x1b[0m  Environment: \x1b[33m' + (process.env.NODE_ENV || 'development') + '\x1b[0m');
    console.log('\x1b[32m║\x1b[0m  Data store: \x1b[36m' + tasksFile + '\x1b[0m');
    console.log('\x1b[32m║\x1b[0m  Log file: \x1b[36m' + path.join(logsDir, 'access.log') + '\x1b[0m');
    console.log('\x1b[32m╚══════════════════════════════════════════════════════════════╝\x1b[0m');
    console.log('');
    console.log('  \x1b[90mQuick test:\x1b[0m');
    console.log('  \x1b[90m  curl http://localhost:' + PORT + '/\x1b[0m');
    console.log('  \x1b[90m  curl -X POST http://localhost:' + PORT + '/tasks \\\x1b[0m');
    console.log('  \x1b[90m    -H "Content-Type: application/json" \\\x1b[0m');
    console.log('  \x1b[90m    -d \'{"title":"Test","description":"Test task","priority":"high","assignee":"John"}\'\x1b[0m');
    console.log('');
  });

  // Graceful shutdown
  process.on('SIGTERM', () => gracefulShutdown(server));
  process.on('SIGINT', () => gracefulShutdown(server));
}

function gracefulShutdown(server) {
  console.log('\n\x1b[33m[SHUTDOWN] Graceful shutdown başlatılıyor...\x1b[0m');
  server.close(() => {
    console.log('\x1b[32m[SHUTDOWN] Sunucu kapatıldı.\x1b[0m');
    process.exit(0);
  });

  // 10 saniye sonra zorla kapat
  setTimeout(() => {
    console.error('\x1b[31m[SHUTDOWN] Zorla kapatılıyor...\x1b[0m');
    process.exit(1);
  }, 10000);
}

// Uygulamayı başlat
startServer();

module.exports = app; // Testler için export