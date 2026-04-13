import express from 'express'
import { salaryDB, eventLogDB } from '../services/db'

const router = express.Router()

// 个税计算接口
router.post('/calculate', async (req, res) => {
  try {
    const { monthlySalary, yearEndBonus = 0 } = req.body

    if (!monthlySalary || monthlySalary <= 0) {
      return res.status(400).json({ error: '请输入有效的月薪' })
    }

    // 记录计算事件
    await eventLogDB.create({
      eventType: 'salary_calculate',
      module: 'salary',
      action: 'calculate_start',
      details: JSON.stringify({ monthlySalary, yearEndBonus })
    })

    // 社保公积金基数（假设按实际工资缴纳，比例仅供参考）
    const socialSecurityBase = Math.min(monthlySalary, 36549) // 2024年上海社保基数上限
    const housingFundBase = Math.min(monthlySalary, 40908) // 2024年上海公积金基数上限

    // 个人缴纳比例（以上海为例）
    const pensionRate = 0.08 // 养老保险
    const medicalRate = 0.02 // 医疗保险
    const unemploymentRate = 0.005 // 失业保险
    const housingFundRate = 0.07 // 住房公积金

    // 计算个人缴纳部分
    const socialSecurity = socialSecurityBase * (pensionRate + medicalRate + unemploymentRate)
    const housingFund = housingFundBase * housingFundRate
    const totalDeduction = socialSecurity + housingFund

    // 个税起征点
    const taxThreshold = 5000

    // 计算应纳税所得额（月度）
    const monthlyTaxableIncome = monthlySalary - totalDeduction - taxThreshold

    // 计算月度个税（按综合所得月度税率表）
    const monthlyTax = calculateTax(monthlyTaxableIncome)

    // 计算年终奖个税（单独计税方式）
    const yearEndBonusTax = calculateYearEndBonusTax(yearEndBonus)

    // 计算月度税后收入
    const monthlyNetIncome = monthlySalary - totalDeduction - monthlyTax

    // 计算年度税后收入（包含年终奖）
    const annualNetIncome = monthlyNetIncome * 12 + (yearEndBonus - yearEndBonusTax)

    const result = {
      monthlySalary,
      yearEndBonus,
      socialSecurity: Math.round(socialSecurity),
      housingFund: Math.round(housingFund),
      totalDeduction: Math.round(totalDeduction),
      monthlyTax: Math.round(monthlyTax),
      yearEndBonusTax: Math.round(yearEndBonusTax),
      monthlyNetIncome: Math.round(monthlyNetIncome),
      annualNetIncome: Math.round(annualNetIncome),
      monthlyBreakdown: {
        gross: monthlySalary,
        socialSecurity: Math.round(socialSecurity),
        housingFund: Math.round(housingFund),
        tax: Math.round(monthlyTax),
        net: Math.round(monthlyNetIncome)
      }
    }

    // 保存到数据库（使用临时用户ID）
    const tempUserId = 'temp_user_' + Date.now()
    await salaryDB.create({
      userId: tempUserId,
      monthlySalary: monthlySalary,
      yearEndBonus: yearEndBonus,
      result: result
    })

    // 记录计算成功事件
    await eventLogDB.create({
      eventType: 'salary_calculate',
      module: 'salary',
      action: 'calculate_success',
      details: JSON.stringify({ monthlyNetIncome: result.monthlyNetIncome })
    })

    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('计算薪资出错:', error)
    
    // 记录错误事件
    await eventLogDB.create({
      eventType: 'error',
      module: 'salary',
      action: 'calculate_error',
      details: JSON.stringify({ error: String(error) })
    })

    res.status(500).json({ error: '计算薪资时出错' })
  }
})

// 按月度税率表计算个税
function calculateTax(income: number): number {
  if (income <= 0) return 0

  const taxBrackets = [
    { min: 0, max: 3000, rate: 0.03, deduction: 0 },
    { min: 3000, max: 12000, rate: 0.10, deduction: 210 },
    { min: 12000, max: 25000, rate: 0.20, deduction: 1410 },
    { min: 25000, max: 35000, rate: 0.25, deduction: 2660 },
    { min: 35000, max: 55000, rate: 0.30, deduction: 4410 },
    { min: 55000, max: 80000, rate: 0.35, deduction: 7160 },
    { min: 80000, max: Infinity, rate: 0.45, deduction: 15160 }
  ]

  for (const bracket of taxBrackets) {
    if (income <= bracket.max) {
      return income * bracket.rate - bracket.deduction
    }
  }

  return 0
}

// 年终奖单独计税
function calculateYearEndBonusTax(bonus: number): number {
  if (bonus <= 0) return 0

  // 将年终奖除以12，找对应税率
  const monthlyBonus = bonus / 12

  const taxBrackets = [
    { min: 0, max: 3000, rate: 0.03, deduction: 0 },
    { min: 3000, max: 12000, rate: 0.10, deduction: 210 },
    { min: 12000, max: 25000, rate: 0.20, deduction: 1410 },
    { min: 25000, max: 35000, rate: 0.25, deduction: 2660 },
    { min: 35000, max: 55000, rate: 0.30, deduction: 4410 },
    { min: 55000, max: 80000, rate: 0.35, deduction: 7160 },
    { min: 80000, max: Infinity, rate: 0.45, deduction: 15160 }
  ]

  for (const bracket of taxBrackets) {
    if (monthlyBonus <= bracket.max) {
      return bonus * bracket.rate - bracket.deduction
    }
  }

  return 0
}

export default router