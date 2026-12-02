import bcrypt from 'bcrypt';

export class PasswordService {
  #saltRounds;

  constructor(saltRounds = 10) {
    this.#saltRounds = saltRounds;
  }

  async hash(plainPassword) {
    return await bcrypt.hash(plainPassword, this.#saltRounds);
  }

  async compare(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}