import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.join(__dirname, '..', '.env') })

const getEnv = (key: string, defaultValue: string): string => {
  return process.env[key] || defaultValue
}

const getEnvNumber = (key: string, defaultValue: number): number => {
  const value = process.env[key]
  return value ? parseInt(value, 10) : defaultValue
}

export const config = {
  server: {
    port: getEnvNumber('PORT', 8000),
    nodeEnv: getEnv('NODE_ENV', 'development'),
    corsOrigin: getEnv('CORS_ORIGIN', '*'),
  },
  database: {
    url: getEnv('DATABASE_URL', 'file:./prisma/dev.db'),
  },
  ollama: {
    baseUrl: getEnv('OLLAMA_BASE_URL', 'http://localhost:11434'),
    model: getEnv('OLLAMA_MODEL', 'qwen3.5:122b'),
    timeout: getEnvNumber('OLLAMA_TIMEOUT', 120000),
  },
  upload: {
    maxSize: getEnvNumber('MAX_UPLOAD_SIZE', 50),
    allowedTypes: getEnv('ALLOWED_FILE_TYPES', '.pdf,.docx,.doc,.txt').split(','),
  },
  security: {
    jwtSecret: getEnv('JWT_SECRET', 'default_secret_change_in_production'),
  },
} as const

export type BackendConfig = typeof config

export function printConfig() {
  console.log('')
  console.log('=====================================')
  console.log('  🚀 职海无涯 - 配置加载完成')
  console.log('=====================================')
  console.log(`📡  服务器端口: ${config.server.port}`)
  console.log(`🌐  Node环境: ${config.server.nodeEnv}`)
  console.log(`🤖  Ollama地址: ${config.ollama.baseUrl}`)
  console.log(`🧠  AI模型: ${config.ollama.model}`)
  console.log(`📦  数据库: ${config.database.url}`)
  console.log('=====================================')
  console.log('')
}

export default config
