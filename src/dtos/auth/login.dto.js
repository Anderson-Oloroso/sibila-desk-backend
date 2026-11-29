import { BaseDto } from '../../core/base.dto.js';
export class LoginDto extends BaseDto {
  #email;
  #password;

  constructor({ email, password }) {
    super();
    this.#email = email?.trim().toLowerCase();
    this.#password = password;
  }

  get email() {
    return this.#email;
  }

  get password() {
    return this.#password;
  }

  toJSON() {
    return {
      email: this.#email
    };
  }
}