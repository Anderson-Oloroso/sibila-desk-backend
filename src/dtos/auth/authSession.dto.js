import { BaseDto } from '../../core/base.dto.js';
export class AuthSessionDto extends BaseDto {
  #token;
  #user;

  constructor({ token, user }) {
    super();
    this.#token = token;
    this.#user = {
      id: user.id,
      fullName: user.full_name || user.fullName,
      email: user.email,
      roleId: user.role_id || user.roleId,
      roleCode: user.role_code || user.roleCode,
      areaId: user.area_id || user.areaId,
      areaCode: user.area_code || user.areaCode
    };
  }

  get token() {
    return this.#token;
  }

  get user() {
    return this.#user;
  }

  toJSON() {
    return {
      token: this.#token,
      user: this.#user
    };
  }
}