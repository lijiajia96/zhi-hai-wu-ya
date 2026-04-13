import express from 'express'
import cors from 'cors'
import prisma from './services/db'
import resumeRoutes from './routes/resume'
import salaryRoutes from './routes/salary'
import chatRoutes from './routes/chat'
import milestoneRoutes from './routes/milestone'
import config, { printConfig } from './config'

const app = express()
const PORT = config.server.port

// 中间件
app.use(cors())
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// 路由
app.use('/api/resume', resumeRoutes)
app.use('/api/salary', salaryRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/milestone', milestoneRoutes)

// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    timestamp: new Date().toISOString()
  })
})

// 服务启动时自动初始化里程碑默认数据
async function initDefaultMilestones() {
  try {
    const count = await prisma.milestone.count()
    if (count === 0) {
      console.log('数据库为空，正在初始化默认里程碑数据...')
      
      // 先确保默认用户存在
      await prisma.user.upsert({
        where: { id: 'default_user' },
        update: {},
        create: {
          id: 'default_user',
          name: '默认用户',
          email: 'default@example.com'
        }
      })
      
      const demoMilestones = [
        {
          period: '2016-2020',
          location: '清华大学',
          role: '计算机科学与技术 本科',
          achievements: 'GPA 3.9/4.0，国家奖学金获得者，ACM竞赛金奖',
          salary: '',
          notes: '系统学习计算机基础，参与多个开源项目',
          orderIndex: 0,
          userId: 'default_user'
        },
        {
          period: '2020-2022',
          location: '字节跳动',
          role: '前端开发工程师',
          achievements: '负责抖音主站前端开发，支撑亿级用户访问，性能优化提升30%',
          salary: '35K/月',
          notes: '从0到1参与多个核心业务开发，快速成长为技术骨干',
          orderIndex: 1,
          userId: 'default_user'
        },
        {
          period: '2022-2024',
          location: '阿里巴巴',
          role: '高级前端工程师',
          achievements: '主导淘宝首页重构，用户体验提升40%，团队技术分享讲师',
          salary: '60K/月 + 股票',
          notes: '负责跨端架构设计，推动团队技术升级',
          orderIndex: 2,
          userId: 'default_user'
        },
        {
          period: '2024-至今',
          location: '某创业公司',
          role: '技术合伙人',
          achievements: '带领10人技术团队，产品月活突破百万，完成A轮融资',
          salary: '80K/月 + 期权',
          notes: '全面负责技术方向和团队管理',
          orderIndex: 3,
          userId: 'default_user'
        }
      ]
      
      await prisma.milestone.createMany({ data: demoMilestones })
      console.log('✅ 已成功初始化4条默认里程碑数据')
    } else {
      console.log(`✅ 数据库已存在 ${count} 条里程碑数据，无需初始化`)
    }
  } catch (error) {
    console.error('❌ 初始化默认数据失败:', error)
  }
}

// 启动服务并初始化数据
async function startServer() {
  printConfig()
  await initDefaultMilestones()
  
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`)
    console.log(`📄 API Documentation: http://localhost:${PORT}/api-docs`)
  })
}

startServer()