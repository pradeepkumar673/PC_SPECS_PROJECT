import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';
import { AppError, ConflictError, UnauthorizedError } from '../utils/errors.js';

const BCRYPT_ROUNDS = 12;

export function createAuthService({
  usersRepository,
  envSource = process.env,
  bcryptRounds = BCRYPT_ROUNDS,
}) {
  function signToken(user) {
    const secret = getJwtSecret(envSource);
    if (!secret) {
      throw new AppError('Authentication secret is not configured on the server.', {
        status: 500,
        code: 'AUTH_CONFIG_ERROR',
      });
    }

    return jwt.sign(
      {
        sub: user.id,
        role: user.role,
      },
      secret,
      { expiresIn: '7d' }
    );
  }

  function generateCsrfToken() {
    return crypto.randomBytes(24).toString('hex');
  }

  /**
   * Public user registration: ALWAYS assigns role='user'. Client-supplied role is ignored.
   */
  async function register({ displayName, email, password }) {
    const existing = await usersRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, bcryptRounds);
    const user = await usersRepository.createUser({
      displayName,
      email,
      passwordHash,
      role: 'user',
    });

    return {
      user,
      token: signToken(user),
      csrfToken: generateCsrfToken(),
    };
  }

  async function login({ email, password }) {
    const userRecord = await usersRepository.findByEmail(email);
    if (!userRecord) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const matches = await bcrypt.compare(password, userRecord.passwordHash);
    if (!matches) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const user = {
      id: userRecord.id,
      displayName: userRecord.displayName,
      email: userRecord.email,
      role: userRecord.role,
      createdAt: userRecord.createdAt,
    };

    return {
      user,
      token: signToken(user),
      csrfToken: generateCsrfToken(),
    };
  }

  /**
   * Protected administrative helper (CLI/seed only, never exposed via public registration).
   */
  async function createPrivilegedUser({ displayName, email, password, role = 'admin' }) {
    if (!['admin', 'moderator'].includes(role)) {
      throw new AppError('Privileged role must be admin or moderator.', { status: 400 });
    }
    const existing = await usersRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('An account with this email already exists.');
    }
    const passwordHash = await bcrypt.hash(password, bcryptRounds);
    return usersRepository.createUser({ displayName, email, passwordHash, role });
  }

  return {
    register,
    login,
    createPrivilegedUser,
    generateCsrfToken,
  };
}
