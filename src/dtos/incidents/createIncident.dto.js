import { BaseDto } from '../../core/base.dto.js';

export class CreateIncidentDto extends BaseDto {
  #title;
  #description;
  #categoryId;
  #priorityId;

  constructor({ title, description, categoryId, priorityId }) {
    super();
    this.#title = title?.trim();
    this.#description = description?.trim();
    this.#categoryId = Number(categoryId);
    this.#priorityId = Number(priorityId);
  }

  get title() { return this.#title; }
  get description() { return this.#description; }
  get categoryId() { return this.#categoryId; }
  get priorityId() { return this.#priorityId; }

  toJSON() {
    return {
      title: this.#title,
      description: this.#description,
      categoryId: this.#categoryId,
      priorityId: this.#priorityId
    };
  }
}