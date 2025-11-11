import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const generateToken = (payload: { id: string; email: string; role: string }): string => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (error) {
    throw new Error('Invalid token');
  }
};
