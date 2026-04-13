import express from 'express'
import { callOllama, callOllamaStream } from '../services/ollamaService'
import prisma from '../services/db'

const router = express.Router()

// 获取默认用户ID
const getDefaultUserId = async (): Promise<string> => {
  const user = await prisma.user.findFirst()
  if (user) return user.id
  
  // 如果没有用户，创建默认用户
  const newUser = await prisma.user.create({
    data: {
      email: 'default_chat_user@example.com',
      name: '默认用户'
    }
  })
  return newUser.id
}

// 获取聊天历史记录
router.get('/history', async (req, res) => {
  try {
    const userId = await getDefaultUserId()
    const messages = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      take: 100 // 最多返回100条历史记录
    })
    
    res.json({
      success: true,
      data: messages.map(m => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt
      }))
    })
  } catch (error) {
    console.error('获取聊天历史失败:', error)
    res.status(500).json({ error: '获取聊天历史失败' })
  }
})

// 清空聊天历史
router.delete('/history', async (req, res) => {
  try {
    const userId = await getDefaultUserId()
    await prisma.chatMessage.deleteMany({
      where: { userId }
    })
    
    res.json({
      success: true,
      message: '聊天历史已清空'
    })
  } catch (error) {
    console.error('清空聊天历史失败:', error)
    res.status(500).json({ error: '清空聊天历史失败' })
  }
})

// 保存单条消息到数据库
const saveMessage = async (role: 'user' | 'assistant', content: string) => {
  try {
    const userId = await getDefaultUserId()
    await prisma.chatMessage.create({
      data: {
        userId,
        role,
        content: content.substring(0, 10000) // 限制长度避免数据库溢出
      }
    })
  } catch (error) {
    console.error('保存消息失败:', error)
  }
}

// 构建聊天提示词
const buildChatPrompt = async (message: string): Promise<string> => {
  // 获取最新的简历内容作为上下文
  let resumeContext = ''
  try {
    const latestResume = await prisma.resume.findFirst({
      orderBy: { createdAt: 'desc' }
    })
    if (latestResume?.content) {
      resumeContext = `
以下是用户的最新简历内容（你可以参考这些信息给出个性化建议）：
${latestResume.content.substring(0, 2000)}
`
    }
  } catch (error) {
    console.error('获取简历上下文失败:', error)
  }

  return `
你是一位专业的职业顾问，擅长职业规划、简历优化、面试指导、薪资谈判等问题解答。
${resumeContext}

用户现在问的问题是：${message}

请给出友好、专业、有针对性的回答，使用清晰的分点结构，适当使用Markdown格式让回答更易读。
`
}

// AI 聊天接口（流式输出 SSE）
router.post('/stream', async (req, res) => {
  try {
    const { message, saveToDb } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({ error: '请输入消息内容' })
    }

    // 1. 保存用户消息到数据库
    if (saveToDb !== false) {
      await saveMessage('user', message)
    }

    // 设置SSE响应头
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    })

    const prompt = await buildChatPrompt(message)

    // 2. 收集完整的AI回复
    let fullAIResponse = ''

    // 流式调用Ollama
    await callOllamaStream(prompt, (chunk) => {
      fullAIResponse += chunk
      // SSE格式: data: {content}\n\n
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`)
    }, 'qwen3.5:122b')

    // 3. 流式输出结束后，保存AI回复到数据库
    if (saveToDb !== false && fullAIResponse.trim()) {
      await saveMessage('assistant', fullAIResponse.trim())
    }

    // 发送结束标记
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
    res.end()

  } catch (error) {
    console.error('处理聊天消息出错:', error)
    if (!res.headersSent) {
      res.status(500).json({ error: 'AI服务暂时不可用，请稍后重试' })
    } else {
      res.write(`data: ${JSON.stringify({ error: '流式输出中断' })}\n\n`)
      res.end()
    }
  }
})

// AI 聊天接口（非流式，保留兼容旧版）
router.post('/send', async (req, res) => {
  try {
    const { message, saveToDb } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({ error: '请输入消息内容' })
    }

    // 保存用户消息
    if (saveToDb !== false) {
      await saveMessage('user', message)
    }

    const prompt = await buildChatPrompt(message)

    // 调用Ollama大模型
    const aiResponse = await callOllama(prompt, 'qwen3.5:122b')
    const aiResponseTrimmed = aiResponse.trim()

    // 保存AI回复
    if (saveToDb !== false && aiResponseTrimmed) {
      await saveMessage('assistant', aiResponseTrimmed)
    }

    res.json({
      success: true,
      data: {
        userMessage: message,
        aiResponse: aiResponseTrimmed,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    console.error('处理聊天消息出错:', error)
    res.status(500).json({ error: 'AI服务暂时不可用，请稍后重试' })
  }
})

export default router