// Logger Middleware - Gelen istekleri konsola ve logs/access.log'a yazar

const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, '..', 'logs', 'access.log');

function writeLog(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;

  console.log(logEntry.trim());

  fs.appendFile(logFilePath, logEntry, (err) => {
    if (err) {
      console.error('[LOGGER ERROR] Log dosyasına yazılamadı:', err.message);
    }
  });
}

function logger(req, res, next) {
  const startTime = Date.now();

  const requestInfo = `${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress}`;
  writeLog(`REQUEST ${requestInfo}`);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const responseInfo = `${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`;
    writeLog(`RESPONSE ${responseInfo}`);
  });

  next();
}

module.exports = logger;