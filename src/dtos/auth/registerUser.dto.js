import { BaseDto } from '../../core/base.dto.js';

export class RegisterUserDto extends BaseDto {
  #fullName;
  #email;
  #password;
  #areaId;
  #roleId;

  constructor({ fullName, email, password, areaId, roleId }) {
    super();
    this.#fullName = fullName?.trim();
    this.#email = email?.trim().toLowerCase();
    this.#password = password;
    this.#areaId = Number(areaId);
    this.#roleId = Number(roleId);
  }

  get fullName() { return this.#fullName; }
  get email() { return this.#email; }
  get password() { return this.#password; }
  get areaId() { return this.#areaId; }
  get roleId() { return this.#roleId; }

  toJSON() {
    return {
      fullName: this.#fullName,
      email: this.#email,
      areaId: this.#areaId,
      roleId: this.#roleId
    };
  }
}