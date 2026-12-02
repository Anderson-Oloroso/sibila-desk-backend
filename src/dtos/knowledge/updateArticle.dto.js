import { BaseDto } from '../../core/base.dto.js';

export class UpdateArticleDto extends BaseDto {
  #title;
  #problem;
  #symptoms;
  #cause;
  #solution;
  #categoryId;

  constructor({ title, problem, symptoms, cause, solution, categoryId }) {
    super();
    this.#title = title?.trim();
    this.#problem = problem?.trim();
    this.#symptoms = symptoms?.trim();
    this.#cause = cause?.trim();
    this.#solution = solution?.trim();
    this.#categoryId = categoryId ? Number(categoryId) : undefined;
  }

  get title() { return this.#title; }
  get problem() { return this.#problem; }
  get symptoms() { return this.#symptoms; }
  get cause() { return this.#cause; }
  get solution() { return this.#solution; }
  get categoryId() { return this.#categoryId; }

  toJSON() {
    return {
      ...(this.#title && { title: this.#title }),
      ...(this.#problem && { problem: this.#problem }),
      ...(this.#symptoms && { symptoms: this.#symptoms }),
      ...(this.#cause && { cause: this.#cause }),
      ...(this.#solution && { solution: this.#solution }),
      ...(this.#categoryId && { categoryId: this.#categoryId })
    };
  }
}