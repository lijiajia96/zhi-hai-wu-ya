import prisma, { eventLogDB } from '../services/db'

// 查看事件日志
async function viewEventLogs(limit: number = 20) {
  console.log(`\n=== 最近 ${limit} 条事件日志 ===\n`)
  
  const logs = await eventLogDB.findAll(limit)
  
  logs.forEach((log: any, index: number) => {
    const time = new Date(log.createdAt).toLocaleString('zh-CN')
    let details = ''
    if (log.details) {
      try {
        const parsed = JSON.parse(log.details)
        details = JSON.stringify(parsed, null, 2)
      } catch {
        details = log.details
      }
    }
    
    console.log(`[${index + 1}] ${time}`)
    console.log(`  类型: ${log.eventType}`)
    console.log(`  模块: ${log.module}`)
    console.log(`  动作: ${log.action}`)
    if (details) {
      console.log(`  详情: ${details}`)
    }
    console.log('---')
  })
  
  console.log(`\n共 ${logs.length} 条日志\n`)
}

// 按类型筛选日志
async function viewLogsByType(eventType: string, limit: number = 20) {
  const logs = await prisma.eventLog.findMany({
    where: { eventType },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
  
  console.log(`\n=== 事件类型: ${eventType} ===\n`)
  logs.forEach((log: any) => {
    const time = new Date(log.createdAt).toLocaleString('zh-CN')
    console.log(`${time} - ${log.action}`)
  })
}

// 主函数
async function main() {
  const args = process.argv.slice(2)
  const command = args[0] || 'all'
  const limit = parseInt(args[1]) || 20
  
  switch (command) {
    case 'all':
      await viewEventLogs(limit)
      break
    case 'upload':
      await viewLogsByType('upload', limit)
      break
    case 'parse':
      await viewLogsByType('parse', limit)
      break
    case 'salary':
      await viewLogsByType('salary_calculate', limit)
      break
    case 'error':
      await viewLogsByType('error', limit)
      break
    default:
      console.log('使用方式:')
      console.log('  npm run logs -- all [数量]   查看所有日志')
      console.log('  npm run logs -- upload      查看上传日志')
      console.log('  npm run logs -- parse       查看解析日志')
      console.log('  npm run logs -- salary      查看薪资计算日志')
      console.log('  npm run logs -- error       查看错误日志')
  }
  
  await prisma.$disconnect()
}

main().catch(console.error)