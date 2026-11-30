import { BaseDto } from '../../core/base.dto.js';

export class CreateArticleDto extends BaseDto {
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
    this.#categoryId = Number(categoryId);
  }

  get title() { return this.#title; }
  get problem() { return this.#problem; }
  get symptoms() { return this.#symptoms; }
  get cause() { return this.#cause; }
  get solution() { return this.#solution; }
  get categoryId() { return this.#categoryId; }

  toJSON() {
    return {
      title: this.#title,
      problem: this.#problem,
      symptoms: this.#symptoms,
      cause: this.#cause,
      solution: this.#solution,
      categoryId: this.#categoryId
    };
  }
}