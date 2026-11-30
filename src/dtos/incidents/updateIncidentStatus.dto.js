import { BaseDto } from '../../core/base.dto.js';

export class UpdateIncidentStatusDto extends BaseDto {
  #statusId;

  constructor({ statusId }) {
    super();
    this.#statusId = Number(statusId);
  }

  get statusId() { return this.#statusId; }

  toJSON() {
    return {
      statusId: this.#statusId
    };
  }
}