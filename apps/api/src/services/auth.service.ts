import { userRepository } from '../repositories/user.repository';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { generateToken } from '../utils/jwt';
import type { Role } from '@prisma/client';

interface RegisterDTO {
  email: string;
  name: string;
  password: string;
  role?: Role;
}

interface LoginDTO {
  email: string;
  password: string;
}

export class AuthService {
  async register(data: RegisterDTO) {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('El usuario ya existe');
    }
    const hashedPassword = await hashPassword(data.password);

    const user = await userRepository.create({
      email: data.email,
      name: data.name,
      password: hashedPassword,
      role: data.role || 'VENDEDOR',
    });

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    };
  }

  async login(data: LoginDTO) {
    const user = await userRepository.findByEmail(data.email);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }
    const isValidPassword = await comparePassword(data.password, user.password);
    if (!isValidPassword) {
      throw new Error('Credenciales inválidas');
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      token,
    };
  }

  async getProfile(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    return user;
  }
}

export const authService = new AuthService();