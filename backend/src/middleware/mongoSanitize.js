/**
 * Simple MongoDB sanitization middleware
 * Removes $ and . characters from object keys to prevent NoSQL injection
 */
export const mongoSanitize = () => (req, res, next) => {
  const sanitizeData = (data) => {
    if (typeof data !== 'object' || data === null) return data;

    if (Array.isArray(data)) {
      return data.map(sanitizeData);
    }

    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      const cleanKey = key.replace(/\$/g, '').replace(/\./g, '');
      sanitized[cleanKey] = sanitizeData(value);
    }
    return sanitized;
  };

  req.body = sanitizeData(req.body);
  req.query = sanitizeData(req.query);
  req.params = sanitizeData(req.params);

  next();
};

export default mongoSanitize;
