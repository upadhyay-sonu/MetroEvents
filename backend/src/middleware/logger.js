/**
 * Request logger middleware
 */
export const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? '✗' : '✓';
    console.log(
      `${level} ${req.method.padEnd(6)} ${req.path.padEnd(30)} ${res.statusCode} ${duration}ms`
    );
  });

  next();
};
