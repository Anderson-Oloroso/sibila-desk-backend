import { BaseDto } from '../../core/base.dto.js';

export class UpdateIncidentDto extends BaseDto {
  #title;
  #description;
  #categoryId;
  #priorityId;

  constructor({ title, description, categoryId, priorityId }) {
    super();
    this.#title = title?.trim();
    this.#description = description?.trim();
    this.#categoryId = categoryId ? Number(categoryId) : undefined;
    this.#priorityId = priorityId ? Number(priorityId) : undefined;
  }

  get title() { return this.#title; }
  get description() { return this.#description; }
  get categoryId() { return this.#categoryId; }
  get priorityId() { return this.#priorityId; }

  toJSON() {
    return {
      ...(this.#title && { title: this.#title }),
      ...(this.#description && { description: this.#description }),
      ...(this.#categoryId && { categoryId: this.#categoryId }),
      ...(this.#priorityId && { priorityId: this.#priorityId })
    };
  }
}