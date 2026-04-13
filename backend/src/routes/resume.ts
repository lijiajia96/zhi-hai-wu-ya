import express from 'express'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import pdfParse from 'pdf-parse'
import mammoth from 'mammoth'
import { resumeDB, eventLogDB } from '../services/db'
import { parseResumeWithAI } from '../services/ollamaService'

const router = express.Router()

// 确保上传目录存在
const uploadDir = path.join(__dirname, '../../uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
})

const upload = multer({ storage })

// 解析 PDF 文件
const parsePDF = async (filePath: string): Promise<string> => {
  const dataBuffer = fs.readFileSync(filePath)
  const data = await pdfParse(dataBuffer)
  return data.text
}

// 解析 Word 文件
const parseWord = async (filePath: string): Promise<string> => {
  const result = await mammoth.extractRawText({ path: filePath })
  return result.value
}

// 上传并解析简历
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' })
    }

    const { path: filePath, filename, originalname, mimetype } = req.file

    // 记录事件日志
    await eventLogDB.create({
      eventType: 'upload',
      module: 'resume',
      action: 'upload_file',
      details: JSON.stringify({ filename: originalname, mimetype })
    })

    let textContent = ''
    
    if (mimetype === 'application/pdf') {
      textContent = await parsePDF(filePath)
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
               mimetype === 'application/msword') {
      textContent = await parseWord(filePath)
    } else if (mimetype === 'text/plain') {
      textContent = fs.readFileSync(filePath, 'utf-8')
    } else {
      return res.status(400).json({ error: '不支持的文件格式' })
    }

    // 确保解析到内容
    if (!textContent || !textContent.trim()) {
      throw new Error('未能从文件中提取到有效内容')
    }

    console.log('开始AI解析简历...')
    // 使用AI解析简历
    const parseResult = await parseResumeWithAI(textContent)
    console.log('AI解析完成')

    // 保存到数据库（自动创建临时用户）
    await resumeDB.create({
      filename: filename,
      originalName: originalname,
      content: textContent,
      extractedInfo: parseResult.data,
      status: 'parsed'
    })

    // 记录解析成功事件
    await eventLogDB.create({
      eventType: 'parse',
      module: 'resume',
      action: 'parse_success',
      details: JSON.stringify({ filename: originalname, note: parseResult.note || '' })
    })

    res.json({
      success: true,
      message: parseResult.note || '文件解析成功',
      data: {
        filename: originalname,
        content: parseResult.rawText,
        extractedInfo: parseResult.data
      }
    })
  } catch (error) {
    console.error('解析文件出错:', error)
    
    // 记录错误事件
    await eventLogDB.create({
      eventType: 'error',
      module: 'resume',
      action: 'parse_error',
      details: JSON.stringify({ error: String(error) })
    })

    res.status(500).json({ error: '解析文件时出错: ' + (error as Error).message })
  }
})

// 获取所有简历版本
router.get('/versions', async (req, res) => {
  try {
    const resumes = await resumeDB.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    res.json({
      success: true,
      data: resumes.map(r => ({
        id: r.id,
        filename: r.originalName,
        createdAt: r.createdAt,
        status: r.status,
        content: r.content,
        data: r.extractedInfo ? (() => {
          try {
            return JSON.parse(r.extractedInfo)
          } catch {
            return null
          }
        })() : null
      }))
    })
  } catch (error) {
    console.error('获取简历列表出错:', error)
    res.status(500).json({ error: '获取简历列表失败' })
  }
})

// 获取单个简历详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const resume = await resumeDB.findUnique({
      where: { id }
    })
    
    if (!resume) {
      return res.status(404).json({ error: '简历不存在' })
    }
    
    res.json({
      success: true,
      data: {
        id: resume.id,
        filename: resume.originalName,
        createdAt: resume.createdAt,
        status: resume.status,
        content: resume.content,
        data: resume.extractedInfo ? (() => {
          try {
            return JSON.parse(resume.extractedInfo)
          } catch {
            return null
          }
        })() : null
      }
    })
  } catch (error) {
    console.error('获取简历详情出错:', error)
    res.status(500).json({ error: '获取简历详情失败' })
  }
})

// 删除简历版本
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params
    await resumeDB.delete({
      where: { id }
    })
    
    await eventLogDB.create({
      eventType: 'delete',
      module: 'resume',
      action: 'delete_resume',
      details: JSON.stringify({ resumeId: id })
    })
    
    res.json({
      success: true,
      message: '简历已删除'
    })
  } catch (error) {
    console.error('删除简历出错:', error)
    res.status(500).json({ error: '删除简历失败' })
  }
})

export default router