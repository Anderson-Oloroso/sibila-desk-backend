import { BaseController } from '../../core/base.controller.js';
import { LoginDto } from '../../dtos/auth/login.dto.js';
import { RegisterUserDto } from '../../dtos/auth/registerUser.dto.js';

export class AuthController extends BaseController {
  #authService;

  constructor(authService) {
    super();
    this.#authService = authService;
    this.login = this.login.bind(this);
    this.register = this.register.bind(this);
    this.me = this.me.bind(this);
  }

  async login (req, res, next) {
    try {
      const loginDto = new LoginDto(req.body);
      const session = await this.#authService.login(loginDto);
      return this.ok(res, session.toJSON(), 'Inicio de sesion exitoso');
    } catch (error) {
      next(error);
    }
  };

  async register (req, res, next){
    try {
      const registerDto = new RegisterUserDto(req.body);
      const newUser = await this.#authService.register(registerDto);
      return this.created(res, newUser, 'Usuario registrado exitosamente');
    } catch (error) {
      next(error);
    }
  };

  async me (req, res, next) {
    try {
      const profile = await this.#authService.getProfile(req.user.id);
      return this.ok(res, profile, 'Perfil de usuario obtenido');
    } catch (error) {
      next(error);
    }
  };
}