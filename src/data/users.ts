import { env } from '../config/env';
import { UserCredentials } from '../types';

/** All demo users, built from .env so no credentials are hard-coded in tests. */
export const users = {
  standard: { username: env.users.standard, password: env.password },
  lockedOut: { username: env.users.lockedOut, password: env.password },
  problem: { username: env.users.problem, password: env.password },
  performanceGlitch: { username: env.users.performanceGlitch, password: env.password },
  invalid: { username: 'invalid_user', password: 'wrong_password' },
} as const satisfies Record<string, UserCredentials>;
