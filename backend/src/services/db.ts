import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
})

// 数据库连接测试
export const testConnection = async () => {
  try {
    await prisma.$connect()
    console.log('数据库连接成功')
  } catch (error) {
    console.error('数据库连接失败:', error)
    process.exit(1)
  }
}

// 用户相关数据库操作
export const userDB = {
  // 创建或获取临时用户
  getOrCreateTempUser: async () => {
    const tempEmail = `temp_${Date.now()}@example.com`
    try {
      return await prisma.user.create({
        data: {
          email: tempEmail,
          name: '临时用户'
        }
      })
    } catch (error) {
      console.error('创建临时用户失败:', error)
      // 如果创建失败，尝试获取一个现有用户
      const user = await prisma.user.findFirst()
      if (user) return user
      throw error
    }
  }
}

// 简历相关数据库操作
export const resumeDB = {
  // 创建简历记录
  create: async (data: {
    userId?: string
    filename: string
    originalName: string
    content?: string
    extractedInfo?: any
    status?: string
  }) => {
    // 如果没有提供userId，创建临时用户
    let userId = data.userId
    if (!userId) {
      const tempUser = await userDB.getOrCreateTempUser()
      userId = tempUser.id
    }
    
    return prisma.resume.create({
      data: {
        ...data,
        userId,
        extractedInfo: data.extractedInfo ? JSON.stringify(data.extractedInfo) as any : undefined
      }
    })
  },

  // 根据ID查找简历
  findById: async (id: string) => {
    return prisma.resume.findUnique({
      where: { id }
    })
  },

  // 根据用户ID查找所有简历
  findByUserId: async (userId: string) => {
    return prisma.resume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })
  },

  // 更新简历状态
  updateStatus: async (id: string, status: string, content?: string, extractedInfo?: any) => {
    return prisma.resume.update({
      where: { id },
      data: {
        status,
        content,
        extractedInfo: extractedInfo ? JSON.stringify(extractedInfo) as any : undefined,
        updatedAt: new Date()
      }
    })
  },

  // 获取所有简历
  findMany: async (options?: any) => {
    return prisma.resume.findMany(options)
  },

  // 获取单个简历
  findUnique: async (options: any) => {
    return prisma.resume.findUnique(options)
  },

  // 删除简历
  delete: async (options: any) => {
    return prisma.resume.delete(options)
  }
}

// 薪资记录相关数据库操作
export const salaryDB = {
  create: async (data: {
    userId?: string
    monthlySalary: number
    yearEndBonus?: number
    result: any
  }) => {
    // 如果没有提供userId，创建临时用户
    let userId = data.userId
    if (!userId) {
      const tempUser = await userDB.getOrCreateTempUser()
      userId = tempUser.id
    }
    
    return prisma.salaryRecord.create({
      data: {
        ...data,
        userId,
        result: JSON.stringify(data.result) as any
      }
    })
  },

  findByUserId: async (userId: string) => {
    return prisma.salaryRecord.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })
  }
}

// 聊天消息相关数据库操作
export const chatDB = {
  create: async (data: {
    userId?: string
    role: string
    content: string
  }) => {
    // 如果没有提供userId，创建临时用户
    let userId = data.userId
    if (!userId) {
      const tempUser = await userDB.getOrCreateTempUser()
      userId = tempUser.id
    }
    
    return prisma.chatMessage.create({
      data: {
        ...data,
        userId
      }
    })
  },

  findByUserId: async (userId: string, limit: number = 50) => {
    return prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    })
  }
}

// 事件日志相关数据库操作
export const eventLogDB = {
  create: async (data: {
    userId?: string
    eventType: string
    module: string
    action: string
    details?: any
  }) => {
    return prisma.eventLog.create({
      data: {
        ...data,
        details: data.details ? JSON.stringify(data.details) as any : undefined
      }
    })
  },

  findAll: async (limit: number = 100) => {
    return prisma.eventLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit
    })
  }
}

// 里程碑相关数据库操作
export const milestoneDB = {
  create: async (data: {
    userId?: string
    period: string
    location: string
    role: string
    achievements?: string
    salary?: string
    notes?: string
    orderIndex?: number
  }) => {
    let userId = data.userId
    if (!userId) {
      const tempUser = await userDB.getOrCreateTempUser()
      userId = tempUser.id
    }
    
    return prisma.milestone.create({
      data: {
        ...data,
        userId,
        orderIndex: data.orderIndex ?? 0
      }
    })
  },

  findByUserId: async (userId: string) => {
    return prisma.milestone.findMany({
      where: { userId },
      orderBy: { orderIndex: 'asc' }
    })
  },
  
  findAll: async () => {
    // 暂时获取所有（因为是单机/个人工具）
    return prisma.milestone.findMany({
      orderBy: { orderIndex: 'asc' }
    })
  },

  update: async (id: string, data: any) => {
    return prisma.milestone.update({
      where: { id },
      data
    })
  },

  delete: async (id: string) => {
    return prisma.milestone.delete({
      where: { id }
    })
  },
  
  // 批量替换里程碑
  batchReplace: async (userId: string, milestones: any[]) => {
    return prisma.$transaction(async (tx) => {
      // 先删除当前用户的所有里程碑
      await tx.milestone.deleteMany({
        where: { userId }
      })
      
      // 批量插入新的里程碑
      if (milestones.length > 0) {
        return tx.milestone.createMany({
          data: milestones.map((m, index) => ({
            ...m,
            userId,
            orderIndex: index
          }))
        })
      }
      return { count: 0 }
    })
  }
}

export default prisma