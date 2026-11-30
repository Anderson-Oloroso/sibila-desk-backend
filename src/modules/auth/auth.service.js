import { BaseService } from '../../core/base.service.js';
import { UnauthorizedError } from '../../errors/unauthorized.error.js';
import { ConflictError } from '../../errors/conflict.error.js';
import { AuthSessionDto } from '../../dtos/auth/authSession.dto.js';

export class AuthService extends BaseService {
  #userRepository;
  #passwordService;
  #tokenService;

  constructor(userRepository, passwordService, tokenService) {
    super();
    this.#userRepository = userRepository;
    this.#passwordService = passwordService;
    this.#tokenService = tokenService;
  }

  async login(loginDto) {
    const user = await this.#userRepository.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedError('Credenciales de acceso invalidas');
    }

    if (!user.is_active) {
      throw new UnauthorizedError('La cuenta de usuario se encuentra inhabilitada');
    }

    const isValidPassword = await this.#passwordService.compare(loginDto.password, user.password_hash);
    if (!isValidPassword) {
      throw new UnauthorizedError('Credenciales de acceso invalidas');
    }

    const tokenPayload = {
      sub: user.id,
      email: user.email,
      roleCode: user.role_code,
      areaId: user.area_id,
      areaCode: user.area_code
    };

    const token = this.#tokenService.sign(tokenPayload);

    return new AuthSessionDto({
      token,
      user
    });
  }

  async register(registerDto) {
    const existing = await this.#userRepository.findByEmail(registerDto.email);
    if (existing) {
      throw new ConflictError('Ya existe un usuario registrado con este correo electronico');
    }

    const passwordHash = await this.#passwordService.hash(registerDto.password);
    const userId = await this.#userRepository.create({
      fullName: registerDto.fullName,
      email: registerDto.email,
      passwordHash,
      areaId: registerDto.areaId,
      roleId: registerDto.roleId
    });

    return await this.#userRepository.findById(userId);
  }

  async getProfile(userId) {
    const user = await this.#userRepository.findById(userId);
    if (!user || !user.is_active) {
      throw new UnauthorizedError('Usuario no encontrado o inactivo');
    }
    return user;
  }
}