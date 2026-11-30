import { BaseDto } from '../../core/base.dto.js';

export class ToggleArticleStateDto extends BaseDto {
  #isActive;
  #isVerified;

  constructor({ isActive, isVerified }) {
    super();
    this.#isActive = isActive !== undefined ? Boolean(isActive) : undefined;
    this.#isVerified = isVerified !== undefined ? Boolean(isVerified) : undefined;
  }

  get isActive() { return this.#isActive; }
  get isVerified() { return this.#isVerified; }

  toJSON() {
    return {
      ...(this.#isActive !== undefined && { isActive: this.#isActive }),
      ...(this.#isVerified !== undefined && { isVerified: this.#isVerified })
    };
  }
}