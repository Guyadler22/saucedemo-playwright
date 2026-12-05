import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

/**
 * Reads a required environment variable and fails fast with a clear message
 * instead of letting a test fail later with an unclear "undefined" error.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Did you run "cp .env.example .env"?`,
    );
  }
  return value;
}

export interface EnvConfig {
  readonly baseUrl: string;
  readonly password: string;

  readonly users: {
    readonly standard: string;
    readonly lockedOut: string;
    readonly problem: string;
    readonly performanceGlitch: string;
  };
}

export const env: EnvConfig = {
  baseUrl: required('BASE_URL'),
  password: required('PASSWORD'),
  
  users: {
    standard: required('STANDARD_USER'),
    lockedOut: required('LOCKED_OUT_USER'),
    problem: required('PROBLEM_USER'),
    performanceGlitch: required('PERFORMANCE_GLITCH_USER'),
  },
};
