const REDACTED_KEY_PATTERN =
  /^(password|passwordhash|password_hash|jwt|jwt_secret|token|csrftoken|x-csrf-token|secret|authorization|cookie|set-cookie|database_url|connectionstring|apikey|api_key|credential|credentials|email|useremail|rawemail)$/i;

function sanitizeString(input) {
  let clean = input.replace(/[\r\n]+/g, ' ');
  clean = clean.replace(
    /((?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/]+:)[^@\s/]+@/gi,
    '$1[REDACTED]@'
  );
  clean = clean.replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');
  return clean;
}

export function redactSensitive(value) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return sanitizeString(value);
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (typeof value !== 'object') return value;

  const clean = {};
  for (const [key, val] of Object.entries(value)) {
    if (REDACTED_KEY_PATTERN.test(key)) {
      clean[key] = '[REDACTED]';
    } else if (typeof val === 'object' && val !== null) {
      clean[key] = redactSensitive(val);
    } else if (typeof val === 'string') {
      clean[key] = sanitizeString(val);
    } else {
      clean[key] = val;
    }
  }
  return clean;
}

export function createLogger({ level = 'info', silent = false } = {}) {
  const levels = { debug: 10, info: 20, warn: 30, error: 40 };
  const threshold = levels[level] ?? levels.info;

  function emit(logLevel, message, meta = {}) {
    if (silent || (levels[logLevel] ?? 20) < threshold) return;
    const entry = {
      timestamp: new Date().toISOString(),
      level: logLevel,
      message: sanitizeString(String(message || '')),
      ...redactSensitive(meta),
    };
    const serialized = JSON.stringify(entry);
    if (logLevel === 'error') {
      console.error(serialized);
    } else if (logLevel === 'warn') {
      console.warn(serialized);
    } else {
      console.info(serialized);
    }
  }

  return {
    debug: (msg, meta) => emit('debug', msg, meta),
    info: (msg, meta) => emit('info', msg, meta),
    warn: (msg, meta) => emit('warn', msg, meta),
    error: (msg, meta) => emit('error', msg, meta),
  };
}
