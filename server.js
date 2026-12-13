// TASKFLOW API - Server Entry Point
// Express uygulamasını başlatır, middleware zincirini kurar, route'ları bağlar

const express = require('express');
const path = require('path');
const fs = require('fs');

const logger = require('./middlewares/logger');
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(logger);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Powered-By', 'Taskflow API');
  next();
});

app.get('/', (req, res) => {
  res.json({
    name: 'Taskflow API',
    version: '1.0.0',
    description: 'Görev ve Proje Yönetim Sistemi REST API',
    repository: 'https://github.com/KibrisFatihi/taskflow-api',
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

app.use('/tasks', taskRoutes);
app.use('/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`,
    suggestion: 'Mevcut endpoint\'ler için GET / isteği yapın'
  });
});

app.use((err, req, res, next) => {
  console.error('[GLOBAL ERROR]', err.stack || err.message);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz JSON formatı'
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'İç sunucu hatası',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const tasksFile = path.join(dataDir, 'tasks.json');
if (!fs.existsSync(tasksFile)) {
  fs.writeFileSync(tasksFile, '[]', 'utf-8');
}

app.listen(PORT, () => {
  console.log('TASKFLOW API v1.0.0');
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Data store: ${tasksFile}`);
  console.log(`Log file: ${path.join(logsDir, 'access.log')}`);
  console.log('');
  console.log('Quick test:');
  console.log(`  curl http://localhost:${PORT}/`);
  console.log(`  curl -X POST http://localhost:${PORT}/tasks \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -d '{"title":"Test","description":"Test task","priority":"high","assignee":"John"}'`);
});