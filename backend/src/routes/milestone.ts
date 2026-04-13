import express from 'express'
import { milestoneDB, userDB, eventLogDB } from '../services/db'
import prisma from '../services/db'
import { formatMilestoneFromResume } from '../services/ollamaService'

const router = express.Router()

// 获取所有里程碑（单机版本，返回所有数据，按顺序排列）
router.get('/', async (req, res) => {
  try {
    const milestones = await prisma.milestone.findMany({
      orderBy: { orderIndex: 'asc' }
    })
    res.json({
      success: true,
      data: milestones
    })
  } catch (error) {
    res.json({
      success: false,
      error: '获取里程碑列表失败',
      data: []
    })
  }
})

// 批量保存/同步里程碑（单机版本，直接替换所有数据）
router.post('/sync', async (req, res) => {
  try {
    const { milestones } = req.body
    
    if (!Array.isArray(milestones)) {
      return res.status(400).json({ error: '参数格式不正确，需要里程碑数组' })
    }

    // 清理前端传来的无用字段
    const cleanMilestones = milestones.map((m: any) => ({
      period: m.period || '',
      location: m.location || '',
      role: m.role || '',
      achievements: m.achievements || '',
      salary: m.salary || '',
      notes: m.notes || ''
    }))

    // 单机版本：先删除所有里程碑，再批量插入新的
    await prisma.$transaction(async (tx) => {
      // 删除所有旧数据
      await tx.milestone.deleteMany({})
      
      // 插入新数据
      if (cleanMilestones.length > 0) {
        await tx.milestone.createMany({
          data: cleanMilestones.map((m, index) => ({
            ...m,
            orderIndex: index,
            userId: 'default_user' // 固定用户ID，避免每次创建新用户
          }))
        })
      }
    })
    
    // 记录事件
    await eventLogDB.create({
      eventType: 'milestone',
      module: 'milestone',
      action: 'sync_milestones',
      details: { count: cleanMilestones.length }
    })

    res.json({
      success: true,
      message: '里程碑同步成功',
      data: { count: cleanMilestones.length }
    })
  } catch (error) {
    console.error('同步里程碑出错:', error)
    res.status(500).json({ error: '同步里程碑失败: ' + (error as Error).message })
  }
})

// 从简历内容格式化生成里程碑
router.post('/format-from-resume', async (req, res) => {
  const requestId = Date.now()
  console.log(`[${requestId}] ==================== 收到简历格式化请求 ====================`)
  console.log(`[${requestId}] 请求参数 resumeContent 长度:`, req.body?.resumeContent?.length || 0, '字符')
  
  try {
    const { resumeContent } = req.body
    
    if (!resumeContent || typeof resumeContent !== 'string') {
      console.log(`[${requestId}] ❌ 参数校验失败: 缺少简历内容`)
      return res.status(400).json({ error: '缺少简历内容参数' })
    }

    console.log(`[${requestId}] ✅ 参数校验通过，开始调用格式化函数...`)
    const milestones = await formatMilestoneFromResume(resumeContent)
    
    console.log(`[${requestId}] ✅ 格式化成功，共 ${milestones.length} 条里程碑`)
    
    await eventLogDB.create({
      eventType: 'milestone',
      module: 'milestone',
      action: 'format_from_resume',
      details: { count: milestones.length }
    })

    console.log(`[${requestId}] ==================== 请求处理完成 ====================`)
    res.json({
      success: true,
      data: milestones
    })
  } catch (error) {
    console.log(`[${requestId}] ❌ 格式化失败:`, (error as Error).message)
    console.log(`[${requestId}] 错误堆栈:`, (error as Error).stack)
    res.status(500).json({ error: '格式化失败: ' + (error as Error).message })
  }
})

export default router

