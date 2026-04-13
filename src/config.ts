type EnvKey = 'VITE_API_BASE_URL' | 'VITE_OLLAMA_MODEL' | 'VITE_ENABLE_STREAMING'

const getEnv = (key: EnvKey, defaultValue: string): string => {
  try {
    const env = (import.meta as Record<string, any>).env
    if (env && typeof env === 'object') {
      return env[key] || defaultValue
    }
  } catch (e) {
    // ignore
  }
  return defaultValue
}

export const config = {
  api: {
    baseURL: getEnv('VITE_API_BASE_URL', '/api'),
    timeout: 120000,
  },
  ollama: {
    defaultModel: getEnv('VITE_OLLAMA_MODEL', 'qwen3.5:122b'),
  },
  app: {
    name: '职海无涯 - AI智能简历管家',
    version: '1.0.0',
  },
  features: {
    enableStreaming: getEnv('VITE_ENABLE_STREAMING', 'true') !== 'false',
    enableSalaryAnalysis: true,
    enableMilestoneMap: true,
  },
} as const

export type AppConfig = typeof config

export default config
