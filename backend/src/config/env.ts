import dotenv from 'dotenv';

dotenv.config();

const NODE_ENVS = ['development', 'production', 'test'] as const;
export type NodeEnv = (typeof NODE_ENVS)[number];

export interface Env {
  NODE_ENV: NodeEnv;
  PORT: number;
  DATABASE_URL: string;
  CORS_ORIGIN: string;
}

const ENV_FILE_HINT = 'backend/.env를 확인하세요.';

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`환경변수 ${key}이(가) 설정되지 않았습니다. ${ENV_FILE_HINT}`);
  }
  return value;
};

const parseNodeEnv = (value: string | undefined): NodeEnv => {
  if (!value) return 'development';
  if ((NODE_ENVS as readonly string[]).includes(value)) return value as NodeEnv;
  throw new Error(
    `환경변수 NODE_ENV 값이 올바르지 않습니다: "${value}" (허용: ${NODE_ENVS.join(', ')}). ${ENV_FILE_HINT}`,
  );
};

const parsePort = (value: string | undefined, defaultValue: number): number => {
  if (!value) return defaultValue;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`환경변수 PORT 값이 올바르지 않습니다: "${value}" (1~65535 정수). ${ENV_FILE_HINT}`);
  }
  return port;
};

const env: Env = {
  NODE_ENV: parseNodeEnv(process.env.NODE_ENV),
  PORT: parsePort(process.env.PORT, 3000),
  DATABASE_URL: requireEnv('DATABASE_URL'),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

export default env;
