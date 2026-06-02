const { randomUUID } = require('crypto');

// Slow request threshold in milliseconds
const SLOW_REQUEST_THRESHOLD_MS = Number(process.env.SLOW_REQUEST_THRESHOLD_MS) || 1000;

const SKIP_PATHS = new Set([
  '/api/health',
  '/api/health/ready',
  '/api/health/deep',
]);

const requestLogger = (req, res, next) => {
  // Skip verbose logs for health check endpoints
  if (SKIP_PATHS.has(req.path)) {
    return next();
  }

  // Attach a unique request ID for distributed tracing across replicas
  const requestId = req.headers['x-request-id'] || randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);

  const start = Date.now();

  // Listen to response finish event to capture status code and duration
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    const logData = {
      requestId,
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl || req.path,
      status: res.statusCode,
      durationMs,
      ip: (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
      userId: req.user ? req.user.id || req.user._id : null,
    };

    // Alert on slow requests — helps identify bottlenecks before they become outages
    if (durationMs > SLOW_REQUEST_THRESHOLD_MS) {
      logData.level = 'SLOW_REQUEST';
      console.warn(JSON.stringify(logData));
    } else if (res.statusCode >= 500) {
      logData.level = 'ERROR';
      console.error(JSON.stringify(logData));
    } else {
      console.log(JSON.stringify(logData));
    }
  });

  next();
};

module.exports = requestLogger;
