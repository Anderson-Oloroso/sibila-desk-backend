export class AppError extends Error {
  #statusCode;
  #details;

  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.#statusCode = statusCode;
    this.#details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  get statusCode() {
    return this.#statusCode;
  }

  get details() {
    return this.#details;
  }

  toJSON() {
    return {
      success: false,
      statusCode: this.#statusCode,
      error: this.name,
      message: this.message,
      ...(this.#details && { details: this.#details })
    };
  }
}