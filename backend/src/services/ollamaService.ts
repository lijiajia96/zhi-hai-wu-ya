import axios from 'axios'
import fs from 'fs'
import path from 'path'
import config from '../config'

const OLLAMA_BASE_URL = config.ollama.baseUrl
const OLLAMA_GENERATE_URL = `${OLLAMA_BASE_URL}/api/generate`
const LOG_FILE = path.join(__dirname, '../../logs/server.log')

// 详细日志函数
const logDetail = (message: string, data?: any) => {
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] ${message}`
  console.log(logMessage)
  
  // 写入日志文件
  try {
    fs.appendFileSync(LOG_FILE, logMessage + '\n')
    if (data) {
      fs.appendFileSync(LOG_FILE, JSON.stringify(data, null, 2) + '\n')
    }
  } catch (e) {
    // 忽略日志写入错误
  }
}

// 调用 Ollama API (使用 generate 端点)
export const callOllama = async (prompt: string, model: string = config.ollama.model): Promise<string> => {
  const startTime = Date.now()
  logDetail(`==================== 开始调用 Ollama ====================`)
  logDetail(`模型: ${model}`)
  logDetail(`Prompt 长度: ${prompt.length} 字符`)
  logDetail(`超时设置: 30分钟`)
  
  try {
    const requestBody = {
      model,
      prompt,
      stream: false
    }

    logDetail(`请求已发送，等待响应...`)
    const response = await axios.post(OLLAMA_GENERATE_URL, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 1800000  // 大模型需要更长超时，设置为30分钟
    })

    const elapsed = Date.now() - startTime
    logDetail(`✅ Ollama 响应成功，耗时: ${(elapsed / 1000).toFixed(2)} 秒`)
    
    if (response.data && response.data.response) {
      logDetail(`响应字段: response，长度: ${response.data.response.length} 字符`)
      logDetail(`响应预览: ${response.data.response.substring(0, 500)}`)
      return response.data.response
    } else if (response.data && response.data.thinking) {
      // qwen3.5:122b 模型格式适配 - 内容在 thinking 字段中
      logDetail(`响应字段: thinking，长度: ${response.data.thinking.length} 字符`)
      logDetail(`响应预览: ${response.data.thinking.substring(0, 500)}`)
      return response.data.thinking
    } else {
      logDetail('❌ Ollama API 返回格式异常', response.data)
      throw new Error('Ollama API 返回格式异常')
    }
  } catch (error) {
    const elapsed = Date.now() - startTime
    logDetail(`❌ Ollama 调用失败，耗时: ${(elapsed / 1000).toFixed(2)} 秒`)
    logDetail('错误详情:', error)
    if (axios.isAxiosError(error)) {
      logDetail(`HTTP 状态码: ${error.response?.status}`)
      logDetail(`错误响应:`, error.response?.data)
      if (error.code === 'ECONNABORTED') {
        logDetail('错误类型: 请求超时')
      } else if (error.code === 'ECONNREFUSED') {
        logDetail('错误类型: 连接被拒绝，请检查Ollama服务是否启动')
      } else if (error.code === 'ETIMEDOUT') {
        logDetail('错误类型: 连接超时，请检查网络')
      }
    }
    throw error
  }
}

// 解析简历内容
export const parseResumeWithAI = async (content: string): Promise<any> => {
  const prompt = `
请分析以下简历内容，提取关键信息并以JSON格式返回：

简历内容：
${content}

请提取以下信息：
{
  "name": "姓名",
  "phone": "手机号码",
  "email": "电子邮箱",
  "education": [
    {
      "school": "学校名称",
      "major": "专业",
      "degree": "学历",
      "period": "就读时间"
    }
  ],
  "workExperience": [
    {
      "company": "公司名称",
      "position": "职位",
      "period": "工作时间",
      "description": "工作描述"
    }
  ],
  "skills": ["技能1", "技能2", "技能3"],
  "summary": "个人简介摘要"
}

注意事项：
1. 如果某些信息不存在，请留空字符串或空数组
2. 确保返回有效的JSON格式
3. 不要添加任何额外的解释或markdown格式
4. 直接返回JSON对象
`

  try {
    const aiResponse = await callOllama(prompt)
    console.log('Ollama 响应预览:', aiResponse.substring(0, 800))
    
    // 尝试解析JSON
    try {
      // 1. 清理qwen3.5模型的思考过程（去除"Thinking Process:"等前缀）
      let cleanedResponse = aiResponse.replace(/Thinking Process:|Process of Thought:/gi, '').trim()
      
      // 2. 去除markdown格式
      cleanedResponse = cleanedResponse.replace(/```json|```|`/g, '').trim()
      
      // 3. 尝试提取JSON对象（处理可能的前缀文本）
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        cleanedResponse = jsonMatch[0]
      }
      
      console.log('清理后的数据:', cleanedResponse.substring(0, 500))
      const parsed = JSON.parse(cleanedResponse)
      
      return {
        success: true,
        data: parsed,
        rawText: content.substring(0, 500) + '...'
      }
    } catch (parseError) {
      console.error('解析JSON失败:', (parseError as Error).message)
      console.error('AI响应内容预览:', aiResponse.substring(0, 1000))
      
      // 降级处理，使用正则提取
      return {
        success: true,
        data: extractInfoFallback(content),
        rawText: content.substring(0, 500) + '...',
        note: 'AI解析格式异常，使用备用提取方式'
      }
    }
  } catch (error) {
    console.error('AI解析失败，使用备用方式:', (error as Error).message)
    // 降级处理 - 总是返回成功，使用备用提取
    return {
      success: true,
      data: extractInfoFallback(content),
      rawText: content.substring(0, 500) + '...',
      note: 'AI服务响应超时，使用备用提取方式'
    }
  }
}

// 备用提取方式（正则）
const extractInfoFallback = (content: string) => {
  const nameMatch = content.match(/姓名[：:]\s*(\S+)/) || content.match(/^(\S{2,4})\s*\n/)
  const phoneMatch = content.match(/1[3-9]\d{9}/)
  const emailMatch = content.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  
  return {
    name: nameMatch ? nameMatch[1] : '未识别',
    phone: phoneMatch ? phoneMatch[0] : '未识别',
    email: emailMatch ? emailMatch[0] : '未识别',
    education: [],
    workExperience: [],
    skills: [],
    summary: content.substring(0, 200) + '...'
  }
}

// 流式调用 Ollama API
export const callOllamaStream = async (
  prompt: string,
  onChunk: (chunk: string) => void,
  model: string = "qwen3.5:122b"
): Promise<void> => {
  const startTime = Date.now()
  logDetail(`==================== 开始流式调用 Ollama ====================`)
  logDetail(`模型: ${model}`)
  logDetail(`Prompt 长度: ${prompt.length} 字符`)
  
  try {
    const requestBody = {
      model,
      prompt,
      stream: true
    }

    logDetail(`流式请求已发送，开始接收数据...`)
    
    const response = await axios.post(OLLAMA_GENERATE_URL, requestBody, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 1800000,
      responseType: 'stream'
    })

    let fullResponse = ''
    
    for await (const chunk of response.data) {
      const lines = chunk.toString().split('\n').filter((line: string) => line.trim())
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line)
          if (data.response) {
            fullResponse += data.response
            onChunk(data.response)
          }
          if (data.done) {
            const elapsed = Date.now() - startTime
            logDetail(`✅ 流式响应完成，总耗时: ${(elapsed / 1000).toFixed(2)} 秒`)
            logDetail(`总响应长度: ${fullResponse.length} 字符`)
          }
        } catch (e) {
          // 忽略解析失败的行
        }
      }
    }
  } catch (error) {
    const elapsed = Date.now() - startTime
    logDetail(`❌ 流式调用失败，耗时: ${(elapsed / 1000).toFixed(2)} 秒`)
    logDetail('错误详情:', error)
    throw error
  }
}

// 测试连接
export const testOllamaConnection = async (): Promise<boolean> => {
  try {
    const response = await callOllama('你好，请只回复"连接成功"两个字，不要其他内容')
    console.log('Ollama连接测试结果:', response)
    return response.includes('成功') || response.includes('你好')
  } catch (error) {
    console.error('Ollama连接测试失败:', error)
    return false
  }
}

// 从简历内容格式化生成人生里程碑
export const formatMilestoneFromResume = async (resumeContent: string): Promise<any[]> => {
  logDetail(`📝 开始从简历生成里程碑，简历内容长度: ${resumeContent.length} 字符`)
  
  const prompt = `
请分析以下简历内容，将所有经历（包括教育经历、工作经历、项目经历等）按时间顺序整理成人生里程碑数组：

简历内容：
${resumeContent}

请按照以下JSON格式返回：
[
  {
    "period": "时间区间，例如：2020-09至2024-06 或 2024.07-至今",
    "location": "我在哪里，例如：清华大学 或 阿里巴巴集团",
    "role": "我在干啥，例如：计算机科学与技术 本科 或 后端开发工程师",
    "achievements": "获得成就、主要负责工作内容",
    "salary": "薪资，如果有提到的话，否则留空",
    "notes": "想说点啥，备注，经历类型：教育/工作/项目等"
  }
]

注意事项：
1. 严格按照给定的JSON数组格式返回，不要添加任何额外解释
2. 按时间从旧到新排序，最久远的经历放在最前面
3. 如果某字段信息缺失，请留空字符串
4. 不要使用markdown格式，直接返回纯JSON
`

  logDetail('🤖 准备调用大模型进行分析...')
  const startTime = Date.now()
  const aiResponse = await callOllama(prompt)
  const elapsed = Date.now() - startTime
  
  logDetail(`🤖 大模型返回完成，总耗时: ${(elapsed / 1000).toFixed(2)} 秒`)
  
  // 解析AI返回的JSON
  try {
    logDetail('🔍 开始解析AI返回的JSON...')
    let cleanedResponse = aiResponse.replace(/Thinking Process:|Process of Thought:/gi, '').trim()
    cleanedResponse = cleanedResponse.replace(/```json|```|`/g, '').trim()
    const jsonMatch = cleanedResponse.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      cleanedResponse = jsonMatch[0]
      logDetail('✅ 成功提取JSON数组')
    } else {
      logDetail('⚠️ 未找到JSON数组标记，尝试直接解析完整响应')
    }
    
    const milestones = JSON.parse(cleanedResponse)
    
    if (!Array.isArray(milestones)) {
      throw new Error('返回格式不是数组')
    }
    
    logDetail(`✅ 里程碑解析成功！共提取 ${milestones.length} 条记录`)
    milestones.forEach((m: any, i: number) => {
      logDetail(`   ${i + 1}. [${m.period}] ${m.location} - ${m.role}`)
    })
    
    return milestones
  } catch (parseError) {
    logDetail('❌ AI返回里程碑JSON解析失败', (parseError as Error).message)
    logDetail('AI响应内容预览:', aiResponse.substring(0, 1000))
    throw new Error('AI格式化失败')
  }
}