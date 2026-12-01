import { BaseDto } from '../../core/base.dto.js';

export class AssistRequestDto extends BaseDto {
  #title;
  #description;
  #categoryCode;
  #topK;

  constructor({ title, description, question, categoryCode, topK } = {}) {
    super();
    this.#title = typeof title === 'string' ? title.trim() : '';
    const rawDescription = description !== undefined ? description : question;
    this.#description = typeof rawDescription === 'string' ? rawDescription.trim() : '';
    this.#categoryCode = typeof categoryCode === 'string' && categoryCode.trim()
      ? categoryCode.trim().toUpperCase()
      : undefined;
    const parsedTopK = Number.parseInt(topK, 10);
    this.#topK = Number.isInteger(parsedTopK) && parsedTopK >= 1 && parsedTopK <= 5
      ? parsedTopK
      : 5;
  }

  get title() { return this.#title; }
  get description() { return this.#description; }
  get categoryCode() { return this.#categoryCode; }
  get topK() { return this.#topK; }

  toJSON() {
    const payload = {
      title: this.#title,
      description: this.#description,
      topK: this.#topK
    };
    if (this.#categoryCode) {
      payload.categoryCode = this.#categoryCode;
    }
    return payload;
  }
}
