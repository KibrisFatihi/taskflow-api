/**
 * Logger Middleware
 * -----------------
 * Gelen her HTTP isteğinin metodunu, endpoint yolunu ve zaman damgasını
 * hem konsola hem de logs/access.log dosyasına kaydeder.
 */

const fs = require('fs');
const path = require('path');

// Log dosyasının yolu
const logFilePath = path.join(__dirname, '..', 'logs', 'access.log');

/**
 * Log mesajını hem konsola hem dosyaya yazar
 * @param {string} message - Loglanacak mesaj
 */
function writeLog(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;

  // Konsola yazdır (renkli çıktı için ANSI kodları)
  console.log(`\x1b[36m${logEntry.trim()}\x1b[0m`);

  // Dosyaya asenkron yaz (performans için non-blocking)
  fs.appendFile(logFilePath, logEntry, (err) => {
    if (err) {
      console.error('\x1b[31m[LOGGER ERROR] Log dosyasına yazılamadı:\x1b[0m', err.message);
    }
  });
}

/**
 * Express middleware fonksiyonu
 * @param {Object} req - Express request objesi
 * @param {Object} res - Express response objesi
 * @param {Function} next - Sonraki middleware'e geçiş
 */
function logger(req, res, next) {
  const startTime = Date.now();

  // İstek başladığında logla
  const requestInfo = `${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress}`;
  writeLog(`▶ REQUEST  ${requestInfo}`);

  // Response bitişini dinle
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
    const responseInfo = `${req.method} ${req.originalUrl} - ${statusColor}${res.statusCode}\x1b[0m - ${duration}ms`;
    writeLog(`◀ RESPONSE ${responseInfo}`);
  });

  next();
}

module.exports = logger;