export class AppLogger {
  #redactedKeys = ['password', 'password_hash', 'token', 'authorization', 'apiKey', 'secret'];

  info(message, context = {}) {
    this.#log('INFO', message, context);
  }

  warn(message, context = {}) {
    this.#log('WARN', message, context);
  }

  error(message, context = {}) {
    this.#log('ERROR', message, context);
  }

  #log(level, message, context) {
    const timestamp = new Date().toISOString();
    const sanitizedContext = this.#redact(context);
    const entry = {
      timestamp,
      level,
      message,
      ...(Object.keys(sanitizedContext).length > 0 && { context: sanitizedContext })
    };
    const output = JSON.stringify(entry);

    if (level === 'ERROR') {
      console.error(output);
    } else if (level === 'WARN') {
      console.warn(output);
    } else {
      console.log(output);
    }
  }

  #redact(data) {
    if (!data || typeof data !== 'object') {
      return data;
    }
    if (Array.isArray(data)) {
      return data.map((item) => this.#redact(item));
    }
    const sanitized = {};
    for (const [key, value] of Object.entries(data)) {
      if (this.#redactedKeys.some((k) => key.toLowerCase().includes(k.toLowerCase()))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.#redact(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
}