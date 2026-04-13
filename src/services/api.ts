import axios from 'axios'
import config from '../config'

// 创建 axios 实例
const api = axios.create({
  baseURL: config.api.baseURL,
  timeout: 1800000, // 大模型需要较长时间，设置为30分钟超时
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证 token 等
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// 简历相关 API
export const resumeApi = {
  // 上传并解析简历
  uploadResume: async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    return api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      timeout: 1800000  // AI解析需要较长时间，设置为30分钟超时
    })
  },

  // 获取所有简历版本
  getResumeVersions: async () => {
    return api.get('/resume/versions')
  },

  // 获取单个简历详情
  getResumeById: async (id: string) => {
    return api.get(`/resume/${id}`)
  },

  // 删除简历版本
  deleteResume: async (id: string) => {
    return api.delete(`/resume/${id}`)
  }
}

// 薪资相关 API
export const salaryApi = {
  // 计算薪资
  calculateSalary: async (data: { monthlySalary: number; yearEndBonus?: number }) => {
    return api.post('/salary/calculate', data)
  }
}

// 聊天相关 API
export const chatApi = {
  // 获取聊天历史记录
  getHistory: async () => {
    return api.get('/chat/history')
  },
  
  // 清空聊天历史
  clearHistory: async () => {
    return api.delete('/chat/history')
  },
  
  // 发送消息（非流式）
  sendMessage: async (message: string, saveToDb: boolean = true) => {
    return api.post('/chat/send', { message, saveToDb })
  },
  
  // 发送消息（流式输出 - 使用axios）
  sendMessageStream: async (
    message: string,
    _onChunk: (chunk: string) => void,
    saveToDb: boolean = true
  ): Promise<void> => {
    await api.post('/chat/stream-simple', { message, saveToDb }, {
      responseType: 'text',
      transformResponse: [(data: any) => data]
    })
  }
}

// 里程碑相关 API
export const milestoneApi = {
  // 获取所有里程碑
  getMilestones: async () => {
    return api.get('/milestone')
  },
  
  // 同步/保存里程碑
  syncMilestones: async (milestones: any[]) => {
    return api.post('/milestone/sync', { milestones })
  },
  
  // 从简历内容格式化生成里程碑
  formatFromResume: async (resumeContent: string) => {
    return api.post('/milestone/format-from-resume', { resumeContent })
  }
}

// 健康检查
export const healthCheck = async () => {
  return api.get('/health')
}

export default api