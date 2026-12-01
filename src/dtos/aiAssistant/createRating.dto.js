import { BaseDto } from '../../core/base.dto.js';

export class CreateRatingDto extends BaseDto {
  #score;
  #comment;

  constructor({ score, comment } = {}) {
    super();
    this.#score = Number(score);
    this.#comment = typeof comment === 'string' && comment.trim()
      ? comment.trim()
      : null;
  }

  get score() { return this.#score; }
  get comment() { return this.#comment; }

  toJSON() {
    return {
      score: this.#score,
      comment: this.#comment
    };
  }
}
