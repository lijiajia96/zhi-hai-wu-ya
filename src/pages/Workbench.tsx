import React, { useState, useEffect } from 'react'
import { Card, Upload, Button, Tabs, message, Descriptions, Tag, Divider, List, Table, Spin } from 'antd'
import { UploadOutlined, FileTextOutlined, SendOutlined, CheckCircleOutlined, RobotOutlined, MessageOutlined, TableOutlined, HistoryOutlined, ThunderboltOutlined, DatabaseOutlined, CompassOutlined, SyncOutlined, SaveOutlined, PlusOutlined, DeleteOutlined, InfoCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { resumeApi, chatApi, milestoneApi } from '../services/api'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'

const Workbench: React.FC = () => {
  interface ResumeVersion {
    id: string
    version: number
    timestamp: number
    filename: string
    content: string
    data: any
    createdAt?: string
    status?: string
  }

  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [chatMessage, setChatMessage] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [isLoadingVersions, setIsLoadingVersions] = useState(false)
  const [resumeVersions, setResumeVersions] = useState<ResumeVersion[]>([])
  const [parsedResult, setParsedResult] = useState<any>(null)
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null)
  // ==================== 窝囊费￥￥ 薪资对比状态 ====================
  interface SalaryTableRow {
    id: string
    rowName: string
    values: string[]
  }
  interface SalaryTableColumn {
    id: string
    name: string
  }
  interface ChatMessage {
    role: string
    content: string
    typing?: boolean
  }
  const [salaryColumns, setSalaryColumns] = useState<SalaryTableColumn[]>([
    { id: 'col-1', name: '项目' },
    { id: 'col-2', name: '当前工作的费用' },
    { id: 'col-3', name: '新offer的费用' },
  ])
  const [salaryRows, setSalaryRows] = useState<SalaryTableRow[]>([
    { id: 'row-1', rowName: '公司的名字', values: ['', '', ''] },
    { id: 'row-2', rowName: '岗位的名字', values: ['', '', ''] },
    { id: 'row-3', rowName: '岗位的工作内容', values: ['', '', ''] },
    { id: 'row-4', rowName: '月薪', values: ['', '', ''] },
    { id: 'row-5', rowName: '预期年终', values: ['', '', ''] },
    { id: 'row-6', rowName: '补贴', values: ['', '', ''] },
  ])
  const [newRowName, setNewRowName] = useState('')
  const [newColumnName, setNewColumnName] = useState('')
  const [salaryComparisonResult, setSalaryComparisonResult] = useState('')
  const [isComparingSalary, setIsComparingSalary] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: '您好！我是您的职业教练。有什么我可以帮助您的吗？' }
  ])
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [parseStatus, setParseStatus] = useState<string>('')

  // 人生里程碑状态
  interface Milestone {
    id?: string
    period: string
    location: string
    role: string
    achievements: string
    salary: string
    notes: string
  }
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [isEditingMilestone, setIsEditingMilestone] = useState(false)
  const [isSavingMilestone, setIsSavingMilestone] = useState(false)
  const [isLoadingMilestone, setIsLoadingMilestone] = useState(false)
  
  // 里程碑同步进度状态
  const [isSyncingMilestone, setIsSyncingMilestone] = useState(false)
  const [syncProgressStage, setSyncProgressStage] = useState(0) // 0:未开始 1:连接AI 2:分析内容 3:提取经历 4:格式化数据
  const [syncResult, setSyncResult] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' })
  const [showSyncResult, setShowSyncResult] = useState(false) // 是否显示结果卡片
  const [activeTab, setActiveTab] = useState('milestone') // 当前激活的tab
  // 示例假数据用于展示效果
  const demoMilestones = [
    {
      period: '2016-2020',
      location: '清华大学',
      role: '计算机科学与技术 本科',
      achievements: 'GPA 3.9/4.0，国家奖学金获得者，ACM竞赛金奖',
      salary: '',
      notes: '系统学习计算机基础，参与多个开源项目'
    },
    {
      period: '2020-2022',
      location: '字节跳动',
      role: '前端开发工程师',
      achievements: '负责抖音主站前端开发，支撑亿级用户访问，性能优化提升30%',
      salary: '35K/月',
      notes: '从0到1参与多个核心业务开发，快速成长为技术骨干'
    },
    {
      period: '2022-2024',
      location: '阿里巴巴',
      role: '高级前端工程师',
      achievements: '主导淘宝首页重构，用户体验提升40%，团队技术分享讲师',
      salary: '60K/月 + 股票',
      notes: '负责跨端架构设计，推动团队技术升级'
    },
    {
      period: '2024-至今',
      location: '某创业公司',
      role: '技术合伙人',
      achievements: '带领10人技术团队，产品月活突破百万，完成A轮融资',
      salary: '80K/月 + 期权',
      notes: '全面负责技术方向和团队管理'
    }
  ]
  const syncStages = [
    '连接AI服务...',
    '分析简历内容...',
    '提取经历信息...',
    '格式化数据结构...'
  ]

  // 加载里程碑数据
  const loadMilestones = async () => {
    setIsLoadingMilestone(true)
    try {
      const response: any = await milestoneApi.getMilestones()
      
      if (response?.success) {
        const milestonesData = response.data || []
        
        if (milestonesData.length > 0) {
          setMilestones(milestonesData)
        } else {
          // 数据库为空时，自动将示例数据写入数据库
          try {
            await milestoneApi.syncMilestones(demoMilestones)
            const newResponse: any = await milestoneApi.getMilestones()
            
            if (newResponse?.success && newResponse?.data?.length > 0) {
              setMilestones(newResponse.data)
              message.success('已初始化默认里程碑数据到数据库')
            } else {
              throw new Error('写入后重新加载失败')
            }
          } catch (initError) {
            setMilestones(demoMilestones)
          }
        }
      } else {
        throw new Error('接口返回失败')
      }
    } catch (error) {
      setMilestones(demoMilestones)
    } finally {
      setIsLoadingMilestone(false)
    }
  }

  // 同步简历数据到里程碑：直接调用Ollama分析完整简历内容
  const handleSyncFromResume = async () => {
    if (resumeVersions.length === 0) {
      message.warning('请先上传并解析简历，暂无可用简历数据')
      return
    }
    
    // 使用当前选中的简历（如果没有选中则默认使用最新的一份）
    const targetResume = currentVersionId 
      ? resumeVersions.find(v => v.id === currentVersionId) || resumeVersions[0]
      : resumeVersions[0]
      
    if (!targetResume?.content) {
      message.warning('当前简历内容为空，请重新上传')
      return
    }

    // 立即重置状态，确保进度UI正常显示
    setIsSyncingMilestone(true)
    setSyncProgressStage(0)
    setSyncResult({ type: null, message: '' })
    setShowSyncResult(true)
    // 自动切换到里程碑Tab，让用户看到进度
    setActiveTab('milestone')
    
    let progressInterval: ReturnType<typeof setInterval> | null = null
    
    try {
      // 进度1：连接AI服务
      setSyncProgressStage(1)
      
      // 模拟进度更新，让用户知道还在运行
      progressInterval = setInterval(() => {
        setSyncProgressStage(prev => {
          if (prev < 3) return prev + 1
          return 2 // 在2和3之间循环，表明还在处理中
        })
      }, 8000)
      
      // 真实调用AI接口，传入选中的单份简历内容
      const response: any = await milestoneApi.formatFromResume(targetResume.content)
      
      // 清除进度定时器
      clearInterval(progressInterval)
      
      // 进度4：格式化数据结构
      setSyncProgressStage(4)
      
      // 处理结果
      if (response?.success && Array.isArray(response.data) && response.data.length > 0) {
        // 成功逻辑：填充数据并自动持久化到数据库
        const count = response.data.length
        setSyncResult({ type: 'success', message: `✅ 同步成功，共提取${count}条记录` })
        setMilestones(response.data)
        setIsEditingMilestone(false)
        
        // 自动保存到数据库
        try {
          await milestoneApi.syncMilestones(response.data)
          message.success(`AI分析成功，${count}条人生里程碑记录已保存到数据库`)
          // 重新加载里程碑数据确保界面显示最新
          await loadMilestones()
        } catch (saveError) {
          console.error('自动保存里程碑失败:', saveError)
          message.warning('同步成功但自动保存失败，请手动点击保存')
          setIsEditingMilestone(true)
        }
      } else {
        // 业务失败：返回成功但无有效数据
        const errorMsg = response?.error || 'AI未识别到有效经历，请手动添加'
        setSyncResult({ type: 'error', message: `❌ 失败：${errorMsg}` })
        message.error(errorMsg)
        console.error('AI返回无效数据:', response)
      }
    } catch (error: any) {
      // 网络/系统错误处理
      if (progressInterval) clearInterval(progressInterval)
      console.error('里程碑格式化完整错误信息:', error)
      let errorMsg = 'AI分析失败'
      if (error?.response?.data?.error) {
        errorMsg = error.response.data.error
      } else if (error?.message) {
        errorMsg = error.message
      } else if (typeof error === 'string') {
        errorMsg = error
      }
      setSyncResult({ type: 'error', message: `❌ 失败：${errorMsg}` })
      message.error(`分析失败：${errorMsg}`)
    } finally {
      // 完成后保持进度卡片显示，不自动关闭
      if (progressInterval) clearInterval(progressInterval)
      setIsSyncingMilestone(false)
    }
  }

  // 保存里程碑
  const handleSaveMilestones = async () => {
    setIsSavingMilestone(true)
    try {
      const response: any = await milestoneApi.syncMilestones(milestones)
      if (response.success) {
        message.success('里程碑保存成功')
        setIsEditingMilestone(false)
        await loadMilestones()
      } else {
        message.error(response.error || '保存失败')
      }
    } catch (error) {
      message.error('保存里程碑出错')
    } finally {
      setIsSavingMilestone(false)
    }
  }

  const addMilestoneRow = () => {
    setMilestones([...milestones, { period: '', location: '', role: '', achievements: '', salary: '', notes: '' }])
  }

  const removeMilestoneRow = (index: number) => {
    const newMilestones = [...milestones]
    newMilestones.splice(index, 1)
    setMilestones(newMilestones)
  }

  const updateMilestone = (index: number, field: keyof Milestone, value: string) => {
    const newMilestones = [...milestones]
    newMilestones[index] = { ...newMilestones[index], [field]: value }
    setMilestones(newMilestones)
  }

  // 从数据库加载所有简历版本
  const loadResumeVersions = async () => {
    setIsLoadingVersions(true)
    try {
      const response: any = await resumeApi.getResumeVersions()
      if (response.success && response.data) {
        const versions = response.data.map((item: any, index: number) => ({
          id: item.id,
          version: response.data.length - index,
          timestamp: new Date(item.createdAt).getTime(),
          filename: item.filename,
          createdAt: item.createdAt,
          status: item.status,
          content: item.content || '',
          data: item.data || null
        }))
        setResumeVersions(versions)
        
        // 默认选中第一个版本
        if (versions.length > 0 && !currentVersionId) {
          setCurrentVersionId(versions[0].id)
          setParsedResult({
            content: versions[0].content || '',
            extractedInfo: versions[0].data || null,
            filename: versions[0].filename
          })
        }
        console.log('✅ 从数据库加载简历版本:', versions.length)
      }
    } catch (error) {
      console.error('加载简历版本失败:', error)
    } finally {
      setIsLoadingVersions(false)
    }
  }

  // 页面加载时从数据库读取
  useEffect(() => {
    loadResumeVersions()
    loadMilestones()
    loadChatHistory()
  }, [])

  // ✅ 页面加载只调用数据库，不自动调用Ollama生成问候语
  // 用户发送第一条消息时才触发AI对话

  // 从数据库加载聊天历史
  const loadChatHistory = async () => {
    try {
      const response: any = await chatApi.getHistory()
      if (response.success && response.data && response.data.length > 0) {
        setChatMessages(response.data.map((msg: any) => ({
          role: msg.role,
          content: msg.content,
          typing: false // 历史消息全部渲染Markdown
        })))
        console.log('✅ 从数据库加载聊天历史:', response.data.length, '条')
      } else {
        // 默认问候语也使用Markdown渲染
        setChatMessages([
          { role: 'assistant', content: '您好！我是您的职业教练。我擅长**职业规划**、**简历优化**、**面试指导**、**薪资谈判**等问题解答，支持**Markdown**格式输出。\n\n有什么我可以帮助您的吗？', typing: false }
        ])
      }
    } catch (error) {
      console.error('加载聊天历史失败:', error)
      // 加载失败时使用默认问候语
      setChatMessages([
        { role: 'assistant', content: '您好！我是您的职业教练。有什么我可以帮助您的吗？', typing: false }
      ])
    }
  }

  // 清空聊天历史
  const clearChatHistory = async () => {
    try {
      await chatApi.clearHistory()
      setChatMessages([
        { role: 'assistant', content: '您好！我是您的职业教练。有什么我可以帮助您的吗？' }
      ])
      message.success('聊天历史已清空')
    } catch (error) {
      message.error('清空聊天历史失败')
    }
  }

  // 切换版本
  const switchToVersion = (versionId: string) => {
    const version = resumeVersions.find(v => v.id === versionId)
    if (version) {
      setParsedResult({
        content: version.content,
        extractedInfo: version.data,
        filename: version.filename
      })
      setCurrentVersionId(versionId)
      message.info(`已切换到 ${version.filename}`)
    }
  }

  // 删除版本（从数据库删除）
  const deleteVersion = async (versionId: string) => {
    try {
      await resumeApi.deleteResume(versionId)
      message.success('版本已从数据库删除')
      // 重新加载列表
      await loadResumeVersions()
      
      // 如果删除的是当前选中的版本
      if (currentVersionId === versionId) {
        const remaining = resumeVersions.filter(v => v.id !== versionId)
        if (remaining.length > 0) {
          setCurrentVersionId(remaining[0].id)
          setParsedResult({
            content: remaining[0].content,
            extractedInfo: remaining[0].data,
            filename: remaining[0].filename
          })
        } else {
          setCurrentVersionId(null)
          setParsedResult(null)
        }
      }
    } catch (error) {
      console.error('删除版本失败:', error)
      message.error('删除版本失败')
    }
  }

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      setUploadedFile(file)
      setParsedResult(null)
      message.success(`文件 ${file.name} 已上传`)
      return false
    },
    accept: '.pdf,.doc,.docx,.txt',
    maxCount: 1,
    showUploadList: false,
  }

  const handleParse = async () => {
    if (!uploadedFile) {
      message.warning('请先上传文件')
      return
    }
    
    console.log('========================================')
    console.log('🚀 开始简历解析任务')
    console.log('📄 文件名:', uploadedFile.name)
    console.log('========================================')
    
    setIsParsing(true)
    setParseStatus('正在上传文件...')
    message.info('开始解析简历，AI分析需要一点时间，请耐心等待...')
    
    const startTime = Date.now()
    
    try {
      console.log('📤 步骤1/4: 正在上传文件到后端...')
      setParseStatus('AI深度解析中...')
      
      const response: any = await resumeApi.uploadResume(uploadedFile)
      
      const endTime = Date.now()
      console.log('⏱️  解析耗时:', (endTime - startTime) / 1000, '秒')
      console.log('📥 步骤2/4: 收到服务器响应')
      
      setParseStatus('处理解析结果...')
      console.log('🔧 步骤3/4: 正在处理解析结果...')
      
      if (response?.success) {
        console.log('💾 步骤4/4: 解析结果已保存到数据库')
        // 从数据库重新加载所有版本
        await loadResumeVersions()
        setParseStatus('')
        message.success(`${response.message || '解析完成'} - 已保存到数据库`)
      } else {
        const errorMsg = response?.error || response?.message || '解析失败'
        console.error('❌ 解析失败:', errorMsg)
        setParseStatus('解析失败: ' + errorMsg)
        message.error(errorMsg)
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || error.message || '网络超时，请检查后端服务或重试'
      setParseStatus('解析出错')
      message.error('解析文件时出错: ' + errorMsg)
    } finally {
      setIsParsing(false)
    }
  }

  const clearParsedResult = () => {
    setUploadedFile(null)
    message.info('已清除上传文件，可重新上传')
  }

  // 打字动画函数，模拟流式输出效果
  const typeTextAnimation = async (fullText: string) => {
    const chars = fullText.split('')
    let currentText = ''
    
    // 打字过程中，逐个字符显示（使用纯文本）
    for (let i = 0; i < chars.length; i++) {
      currentText += chars[i]
      setChatMessages(prev => {
        const newMessages = [...prev]
        const lastIndex = newMessages.length - 1
        if (lastIndex >= 0 && newMessages[lastIndex].role === 'assistant') {
          newMessages[lastIndex] = {
            role: 'assistant',
            content: currentText,
            typing: i < chars.length - 1 // 标记是否仍在打字中
          }
        }
        return newMessages
      })
      // 打字速度：每个字符 12ms，自然流畅
      await new Promise(resolve => setTimeout(resolve, 12))
    }
  }

  const handleSendMessage = async () => {
    if (!chatMessage.trim()) {
      message.warning('请输入消息')
      return
    }
    
    const messageToSend = chatMessage
    setChatMessage('')
    setIsChatLoading(true)
    
    try {
      console.log('发送消息:', messageToSend)
      
      // 1. 添加用户消息
      const userMsg = { role: 'user', content: messageToSend }
      setChatMessages(prev => [...prev, userMsg])
      
      // 2. 添加空的AI消息占位
      await new Promise(resolve => setTimeout(resolve, 50))
      setChatMessages(prev => [...prev, { role: 'assistant', content: '', typing: true }])
      
      // 3. 调用API获取完整回复
      const response: any = await chatApi.sendMessage(messageToSend)
      
      if (response.success) {
        const fullResponse = response.data.aiResponse
        console.log('收到回复，开始打字动画:', fullResponse.length, '字符')
        
        // 4. 打字动画展示（和ChatGPT一样的流式效果）
        // 打字过程中使用纯文本，打字完成后自动切换到Markdown渲染
        setIsChatLoading(false)
        await typeTextAnimation(fullResponse)
        console.log('打字动画完成，Markdown格式已自动渲染')
      }
      
    } catch (error) {
      console.error('发送消息错误:', error)
      message.error('AI服务暂时不可用，请稍后重试')
    } finally {
      setIsChatLoading(false)
    }
  }

  const renderStructuredTable = () => {
    if (!parsedResult) return null
    
    const info = parsedResult.extractedInfo || {}
    
    const basicColumns: ColumnsType<any> = [
      {
        title: '字段',
        dataIndex: 'field',
        key: 'field',
        width: 120,
        render: (text: string) => <span className="font-semibold text-slate-600">{text}</span>,
      },
      {
        title: '内容',
        dataIndex: 'value',
        key: 'value',
        render: (text: string) => <span className="text-slate-800">{text || '-'}</span>,
      },
    ]
    
    const basicData = [
      { key: '1', field: '姓名', value: info?.name || '未识别' },
      { key: '2', field: '电话', value: info?.phone || '未识别' },
      { key: '3', field: '邮箱', value: info?.email || '未识别' },
    ]
    
    const eduColumns: ColumnsType<any> = [
      { title: '学校', dataIndex: 'school', key: 'school', render: (text: string) => <span className="font-semibold text-slate-700">{text}</span> },
      { title: '专业', dataIndex: 'major', key: 'major' },
      { title: '学历', dataIndex: 'degree', key: 'degree' },
      { title: '时间', dataIndex: 'period', key: 'period' },
    ]
    
    const workColumns: ColumnsType<any> = [
      { title: '公司', dataIndex: 'company', key: 'company', render: (text: string) => <span className="font-semibold text-slate-700">{text}</span> },
      { title: '职位', dataIndex: 'position', key: 'position' },
      { title: '时间', dataIndex: 'period', key: 'period' },
      { title: '描述', dataIndex: 'description', key: 'description', render: (text: string) => <div className="max-w-md truncate">{text}</div> },
    ]
    
    const skillColumns: ColumnsType<any> = [
      {
        title: '序号',
        dataIndex: 'index',
        key: 'index',
        width: 80,
        render: (text: number) => <span className="text-slate-500">{text}</span>,
      },
      {
        title: '技能名称',
        dataIndex: 'skill',
        key: 'skill',
        render: (text: string) => (
          <Tag className="px-4 py-1.5 border-blue-200 bg-blue-50 text-blue-700 text-sm font-medium">
            {text}
          </Tag>
        ),
      },
    ]
    
    const getSkillData = () => {
      if (!info?.skills) return []
      const skills = Array.isArray(info.skills) ? info.skills : [info.skills]
      return skills.map((skill: string, index: number) => ({
        key: index,
        index: index + 1,
        skill: skill,
      }))
    }
    
    return (
      <div className="space-y-6 scale-in">
        <Card 
          title={
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #2563EB, #3B82F6)' }}></span>
              <span className="text-lg font-semibold">基本信息</span>
            </div>
          } 
          className="card-elevated"
          styles={{ body: { padding: '24px' } }}
        >
          <Table 
            columns={basicColumns} 
            dataSource={basicData} 
            pagination={false}
            bordered={false}
            size="middle"
          />
        </Card>
        
        {info?.education && info.education.length > 0 && (
          <Card 
            title={
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #2563EB, #3B82F6)' }}></span>
                <span className="text-lg font-semibold">教育经历</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '24px' } }}
          >
            <Table 
              columns={eduColumns} 
              dataSource={info.education.map((item: any, index: number) => ({ ...item, key: index }))} 
              pagination={false}
              bordered={false}
              size="middle"
            />
          </Card>
        )}
        
        {info?.workExperience && info.workExperience.length > 0 && (
          <Card 
            title={
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #2563EB, #3B82F6)' }}></span>
                <span className="text-lg font-semibold">工作经历</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '24px' } }}
          >
            <Table 
              columns={workColumns} 
              dataSource={info.workExperience.map((item: any, index: number) => ({ ...item, key: index }))} 
              pagination={false}
              bordered={false}
              size="middle"
            />
          </Card>
        )}
        
        {info?.skills && info.skills.length > 0 && (
          <Card 
            title={
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #2563EB, #3B82F6)' }}></span>
                <span className="text-lg font-semibold">技能标签</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '24px' } }}
          >
            <Table 
              columns={skillColumns} 
              dataSource={getSkillData()} 
              pagination={false}
              bordered={false}
              size="middle"
            />
          </Card>
        )}
        
        {info?.summary && (
          <Card 
            title={
              <div className="flex items-center gap-3">
                <span className="w-1.5 h-6 rounded-full" style={{ background: 'linear-gradient(180deg, #2563EB, #3B82F6)' }}></span>
                <span className="text-lg font-semibold">个人简介</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '24px' } }}
          >
            <div 
              className="p-6 rounded-xl"
              style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.03), rgba(249, 115, 22, 0.02))' }}
            >
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{info.summary}</p>
            </div>
          </Card>
        )}
        
        <div className="flex items-center justify-end text-sm text-slate-400 gap-2 mt-6">
          <RobotOutlined />
          <span>由 AI 智能解析 · Qwen 3.5</span>
        </div>
      </div>
    )
  }
  
  const renderAIParseResult = () => {
    if (!parsedResult) return null
    
    const info = parsedResult.extractedInfo || {}
    
    return (
      <Card 
        title={
          <div className="flex items-center gap-3">
            <ThunderboltOutlined style={{ color: '#2563EB' }} />
            <span className="font-semibold">AI 智能解析结果</span>
          </div>
        } 
        className="card-elevated scale-in"
        styles={{ body: { padding: '28px' } }}
      >
        <Descriptions bordered={false} column={2} className="mb-8" size="small">
          <Descriptions.Item label="文件名" className="font-medium">{parsedResult.filename}</Descriptions.Item>
          <Descriptions.Item label="姓名">{info?.name || '未识别'}</Descriptions.Item>
          <Descriptions.Item label="电话">{info?.phone || '未识别'}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{info?.email || '未识别'}</Descriptions.Item>
        </Descriptions>

        {info?.education && info.education.length > 0 && (
          <>
            <Divider orientation="left" className="text-slate-600 font-semibold">
              教育经历
            </Divider>
            <List
              dataSource={info.education}
              renderItem={(item: any) => (
                <List.Item className="py-4 border-b border-slate-100 last:border-b-0">
                  <List.Item.Meta
                    title={<span className="font-semibold text-slate-800">{item.school || '学校名称'}</span>}
                    description={<span className="text-slate-500">{`${item.major || ''} ${item.degree || ''} ${item.period || ''}`}</span>}
                  />
                </List.Item>
              )}
              className="mb-8 p-6 rounded-xl bg-slate-50/70"
            />
          </>
        )}

        {info?.workExperience && info.workExperience.length > 0 && (
          <>
            <Divider orientation="left" className="text-slate-600 font-semibold">
              工作经历
            </Divider>
            <List
              dataSource={info.workExperience}
              renderItem={(item: any) => (
                <List.Item className="py-4 border-b border-slate-100 last:border-b-0">
                  <List.Item.Meta
                    title={<span className="font-semibold text-slate-800">{`${item.company || '公司名称'} - ${item.position || '职位'}`}</span>}
                    description={
                      <div className="mt-2">
                        <p className="text-slate-500 text-sm">{item.period || ''}</p>
                        <p className="text-slate-600 mt-2">{item.description || ''}</p>
                      </div>
                    }
                  />
                </List.Item>
              )}
              className="mb-8 p-6 rounded-xl bg-slate-50/70"
            />
          </>
        )}

        {info?.skills && info.skills.length > 0 && (
          <>
            <Divider orientation="left" className="text-slate-600 font-semibold">
              技能标签
            </Divider>
            <div className="flex flex-wrap gap-3 mb-8 p-6 rounded-xl bg-slate-50/70">
              {Array.isArray(info.skills) ? (
                info.skills.map((skill: string, index: number) => (
                  <Tag 
                    key={index} 
                    className="px-4 py-1.5 border-blue-200 bg-blue-50 text-blue-700 font-medium"
                  >
                    {skill}
                  </Tag>
                ))
              ) : (
                <Tag className="px-4 py-1.5 border-blue-200 bg-blue-50 text-blue-700 font-medium">
                  {info.skills}
                </Tag>
              )}
            </div>
          </>
        )}

        {info?.summary && (
          <>
            <Divider orientation="left" className="text-slate-600 font-semibold">
              个人简介
            </Divider>
            <div className="p-6 rounded-xl mb-8 bg-slate-50/70">
              <p className="text-slate-600 leading-relaxed">{info.summary}</p>
            </div>
          </>
        )}

        <Divider orientation="left" className="text-slate-600 font-semibold">
          内容预览
        </Divider>
        <div className="p-6 rounded-xl mb-6 bg-slate-50/70">
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-4">{parsedResult.content}</p>
        </div>
        
        <div className="flex items-center justify-end text-sm text-slate-400 gap-2">
          <RobotOutlined />
          <span>由 AI 智能解析 · Qwen 3.5</span>
        </div>
      </Card>
    )
  }

  const tabItems = [
    {
      key: 'milestone',
      label: (
        <div className="flex items-center gap-2 px-2">
          <CompassOutlined />
          <span>人生里程碑</span>
        </div>
      ),
      children: (
        <div className="space-y-6 fade-in-up">
          <Card 
            title={
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CompassOutlined style={{ color: '#2563EB' }} />
                  <span className="font-semibold">人生里程碑</span>
                </div>
                <div className="flex gap-3">
                  <Button 
                    icon={<SyncOutlined />} 
                    onClick={handleSyncFromResume}
                    disabled={resumeVersions.length === 0 || isSyncingMilestone}
                    title={resumeVersions.length === 0 ? "请先上传并解析简历" : "将基于最新上传的简历生成里程碑"}
                    loading={isSyncingMilestone}
                  >
                    {isSyncingMilestone ? '同步中...' : '从简历同步'}
                  </Button>
                  {!isEditingMilestone ? (
                    <Button 
                      type="primary"
                      onClick={() => setIsEditingMilestone(true)}
                      disabled={isSyncingMilestone}
                    >
                      编辑内容
                    </Button>
                  ) : (
                    <>
                      <Button onClick={() => { setIsEditingMilestone(false); loadMilestones() }} disabled={isSyncingMilestone}>取消</Button>
                      <Button 
                        type="primary" 
                        icon={<SaveOutlined />} 
                        onClick={handleSaveMilestones}
                        loading={isSavingMilestone}
                        style={{ background: '#2563EB' }}
                        disabled={isSyncingMilestone}
                      >
                        保存
                      </Button>
                    </>
                  )}
                </div>
              </div>
            }
            className="card-elevated"
          >
            {isLoadingMilestone ? (
              <div className="flex justify-center py-10">
                <Spin size="large" />
              </div>
            ) : milestones.length === 0 && !isEditingMilestone ? (
              <div className="text-center py-16">
                <CompassOutlined className="text-5xl text-slate-300 mb-4" />
                <p className="text-slate-500 mb-4">暂无里程碑数据</p>
                <Button type="primary" onClick={() => setIsEditingMilestone(true)}>开始记录</Button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[120px]">时间</th>
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[150px]">我在哪里</th>
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[150px]">我在干啥</th>
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[200px]">获得成就</th>
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[100px]">薪资</th>
                      <th className="py-3 px-4 font-semibold text-slate-600 min-w-[150px]">想说点啥</th>
                      {isEditingMilestone && <th className="py-3 px-4 w-[60px]">操作</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {milestones.map((item, index) => (
                      <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                        {isEditingMilestone ? (
                          <>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.period} onChange={e => updateMilestone(index, 'period', e.target.value)} placeholder="如：2020-2024" /></td>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.location} onChange={e => updateMilestone(index, 'location', e.target.value)} placeholder="公司/学校" /></td>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.role} onChange={e => updateMilestone(index, 'role', e.target.value)} placeholder="职位/专业" /></td>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.achievements} onChange={e => updateMilestone(index, 'achievements', e.target.value)} placeholder="主要成就" /></td>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.salary} onChange={e => updateMilestone(index, 'salary', e.target.value)} placeholder="薪资水平" /></td>
                            <td className="py-3 px-4"><input className="w-full px-3 py-1.5 border rounded-md" value={item.notes} onChange={e => updateMilestone(index, 'notes', e.target.value)} placeholder="备注/感想" /></td>
                            <td className="py-3 px-4">
                              <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeMilestoneRow(index)} />
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-4 px-4 text-slate-700 font-medium">{item.period || '-'}</td>
                            <td className="py-4 px-4 text-slate-800">{item.location || '-'}</td>
                            <td className="py-4 px-4 text-slate-600">{item.role || '-'}</td>
                            <td className="py-4 px-4 text-slate-600">{item.achievements || '-'}</td>
                            <td className="py-4 px-4 text-slate-600 font-medium">{item.salary || '-'}</td>
                            <td className="py-4 px-4 text-slate-500 italic">{item.notes || '-'}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {isEditingMilestone && (
                  <Button 
                    type="dashed" 
                    block 
                    icon={<PlusOutlined />} 
                    onClick={addMilestoneRow}
                    className="mt-4"
                  >
                    添加一条里程碑
                  </Button>
                )}
              </div>

              {/* 同步中进度展示 - 放在表格下方 */}
              {showSyncResult && !syncResult.type && (
                <div className="mt-4 p-4 rounded-xl border scale-in" style={{ 
                  background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.03), rgba(249, 115, 22, 0.02))',
                  borderColor: 'rgba(37, 99, 235, 0.15)',
                }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)' }}>
                        <RobotOutlined className="text-white text-xs" />
                      </div>
                      <span className="font-semibold text-slate-700 text-sm">AI 正在分析简历内容</span>
                    </div>
                    
                    <Button 
                      type="text" 
                      size="small" 
                      onClick={() => {
                        setShowSyncResult(false)
                        setSyncResult({ type: null, message: '' })
                        setSyncProgressStage(0)
                      }}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      ×
                    </Button>
                  </div>
                  
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-xs text-slate-500">{syncProgressStage}/4</div>
                    </div>
                    
                    {/* 进度条 */}
                    <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mb-3">
                      <div 
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ 
                          width: `${(syncProgressStage / 4) * 100}%`,
                          background: 'linear-gradient(90deg, #2563EB, #F97316)',
                        }}
                      ></div>
                    </div>
                    
                    {/* 阶段列表 */}
                    <div className="space-y-1.5 mb-3">
                      {syncStages.map((stage, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] transition-all ${
                            index < syncProgressStage 
                              ? 'bg-green-100 text-green-600' 
                              : index === syncProgressStage - 1
                                ? 'bg-blue-100 text-blue-600 pulse-soft'
                                : 'bg-slate-100 text-slate-400'
                          }`}>
                            {index < syncProgressStage ? '✓' : index + 1}
                          </div>
                          <span className={`text-xs ${
                            index === syncProgressStage - 1
                              ? 'text-blue-600 font-medium'
                              : index < syncProgressStage
                                ? 'text-green-600 line-through'
                                : 'text-slate-400'
                          }`}>
                            {stage}
                          </span>
                          {index === syncProgressStage - 1 && (
                            <div className="flex gap-1 ml-1">
                              <span className="w-1 h-1 rounded-full bg-blue-500 bounce-dot"></span>
                              <span className="w-1 h-1 rounded-full bg-blue-500 bounce-dot"></span>
                              <span className="w-1 h-1 rounded-full bg-blue-500 bounce-dot"></span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    <p className="text-[10px] text-slate-500">
                      💡 大模型分析通常需要30-60秒，请耐心等待，不要关闭页面
                    </p>
                  </>
                </div>
              )}

              {/* 同步结果展示 - 放在表格下方，缩小尺寸 */}
              {showSyncResult && syncResult.type && (
                <div className="mt-4 p-3 rounded-lg border scale-in" style={{ 
                  background: syncResult.type === 'success'
                    ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(5, 150, 105, 0.03))'
                    : 'linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(220, 38, 38, 0.03))',
                  borderColor: syncResult.type === 'success'
                    ? 'rgba(16, 185, 129, 0.3)'
                    : 'rgba(239, 68, 68, 0.3)',
                }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        syncResult.type === 'success' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {syncResult.type === 'success' ? (
                          <CheckCircleOutlined className="text-green-600 text-xs" />
                        ) : (
                          <span className="text-red-600 text-xs">!</span>
                        )}
                      </div>
                      <span className={`font-medium text-sm ${
                        syncResult.type === 'success' ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {syncResult.message}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* 操作按钮 - 小尺寸 */}
                      {syncResult.type === 'success' && (
                        <>
                          <Button 
                            type="primary" 
                            size="small"
                            onClick={() => setIsEditingMilestone(true)}
                          >
                            编辑
                          </Button>
                          <Button 
                            size="small"
                            onClick={() => {
                              setShowSyncResult(false)
                              setSyncResult({ type: null, message: '' })
                              setSyncProgressStage(0)
                            }}
                          >
                            关闭
                          </Button>
                        </>
                      )}
                      {syncResult.type === 'error' && (
                        <>
                          <Button 
                            type="primary"
                            size="small" 
                            onClick={handleSyncFromResume}
                          >
                            重试
                          </Button>
                          <Button 
                            size="small"
                            onClick={() => setIsEditingMilestone(true)}
                          >
                            手动添加
                          </Button>
                          <Button 
                            size="small"
                            onClick={() => {
                              setShowSyncResult(false)
                              setSyncResult({ type: null, message: '' })
                              setSyncProgressStage(0)
                            }}
                          >
                            关闭
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              </>
            )}
          </Card>
        </div>
      )
    },
    {
      key: 'upload',
      label: (
        <div className="flex items-center gap-2 px-2">
          <FileTextOutlined />
          <span>上传简历</span>
        </div>
      ),
      children: (
        <div className="space-y-6 fade-in-up">
          <Card 
            title={
              <div className="flex items-center gap-3">
                <UploadOutlined />
                <span className="font-semibold">上传简历文件</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '40px' } }}
          >
            <div className="flex flex-col items-center justify-center py-8">
              <div className="mb-8">
                <Upload {...uploadProps}>
                  <div 
                    className="w-56 h-56 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all duration-100 group"
                    style={{ 
                      borderColor: '#CBD5E1',
                      background: '#FAFBFC',
                    }}
                  >
                    <div 
                      className="w-20 h-20 rounded-xl flex items-center justify-center mb-4 transition-all duration-100 group-hover:scale-110"
                      style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.1))' }}
                    >
                      <UploadOutlined className="text-4xl" style={{ color: '#2563EB' }} />
                    </div>
                    <span className="text-slate-700 font-semibold">点击或拖拽上传</span>
                    <span className="text-slate-500 text-sm mt-1">PDF / DOC / DOCX / TXT</span>
                  </div>
                </Upload>
              </div>
              
              {uploadedFile && (
                <div 
                  className="mt-2 p-5 rounded-xl border w-full max-w-lg transition-all duration-100 success-pop"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.04), rgba(59, 130, 246, 0.02))',
                    borderColor: 'rgba(37, 99, 235, 0.2)',
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)' }}
                    >
                      <FileTextOutlined className="text-white text-lg" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{uploadedFile.name}</p>
                      <p className="text-sm text-slate-500">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-green-600">✓</span>
                    </div>
                  </div>
                </div>
              )}

              {isParsing && parseStatus && (
                <div 
                  className="mt-8 p-5 rounded-xl border w-full max-w-lg pulse-soft"
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.06), rgba(59, 130, 246, 0.03))',
                    borderColor: 'rgba(37, 99, 235, 0.3)',
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bounce-dot" style={{ background: '#2563EB' }}></span>
                      <span className="w-2.5 h-2.5 rounded-full bounce-dot" style={{ background: '#2563EB' }}></span>
                      <span className="w-2.5 h-2.5 rounded-full bounce-dot" style={{ background: '#2563EB' }}></span>
                    </div>
                    <span className="text-slate-700 font-semibold">{parseStatus}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 ml-10">AI正在深度分析您的简历内容，通常需要30-60秒...</p>
                </div>
              )}
              
              {!isParsing && parseStatus && parseStatus.includes('失败') && (
                <div className="mt-8 p-5 rounded-xl border border-red-200 bg-red-50 w-full max-w-lg">
                  <div className="flex items-center gap-4">
                    <span className="text-red-500 text-2xl">⚠️</span>
                    <span className="text-red-700 font-semibold">{parseStatus}</span>
                  </div>
                </div>
              )}
              
              {uploadedFile && !parsedResult && !isParsing && (
                <Button
                  type="primary"
                  size="large"
                  className="mt-10 h-14 px-12 btn-shine"
                  loading={isParsing}
                  onClick={handleParse}
                  icon={<RobotOutlined />}
                >
                  AI 智能解析
                </Button>
              )}
              
              {parsedResult && !isParsing && (
                <div className="mt-10">
                  <div 
                    className="flex items-center gap-3 mb-6 p-4 rounded-xl border success-pop"
                    style={{ 
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.06), rgba(37, 99, 235, 0.03))',
                      borderColor: 'rgba(16, 185, 129, 0.3)',
                    }}
                  >
                    <span className="text-green-500 text-2xl">✓</span>
                    <span className="text-green-700 font-semibold">简历解析成功！</span>
                    <span className="text-slate-500 text-sm ml-2">查看下方或切换到「结构化表格」标签页</span>
                  </div>
                  <div className="flex gap-4">
                    <Button
                      size="large"
                      className="h-12 px-8"
                      onClick={clearParsedResult}
                    >
                      重新上传
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {renderAIParseResult()}
        </div>
      ),
    },
    {
      key: 'chat',
      label: (
        <div className="flex items-center gap-2 px-2">
          <MessageOutlined />
          <span>聊聊人生</span>
        </div>
      ),
      children: (
        <div className="space-y-6 fade-in-up">
          <div className="card-elevated rounded-lg overflow-hidden shadow border border-slate-200">
            {/* 对话头部 */}
            <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between">
              <h3 className="text-slate-800 font-semibold text-base">职业顾问</h3>
              <Button 
                size="small" 
                type="text" 
                danger 
                icon={<DeleteOutlined />}
                onClick={clearChatHistory}
              >
                清空历史
              </Button>
            </div>
            
            {/* 对话内容区 */}
            <div 
              className="h-[700px] p-6 overflow-y-auto bg-[#f5f5f5]"
            >
              <div className="space-y-6">
                {chatMessages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {/* 用户消息：微信风格亮蓝色气泡，清晰可见 */}
                      {/* 助理消息：浅灰色气泡 */}
                      <div className="max-w-[75%]">
                        {msg.role === 'user' ? (
                          <div 
                            className="px-4 py-2.5 rounded-xl rounded-tr-none text-white font-medium shadow-sm markdown-content text-xl"
                            style={{ backgroundColor: '#07C160' }}
                          >
                            {msg.content}
                          </div>
                        ) : (
                          <div className="px-4 py-2.5 rounded-xl rounded-tl-none bg-white border border-gray-200 text-gray-800 shadow-sm markdown-content">
                            {/* ✅ 实时渲染Markdown：打字过程中也渲染格式，和ChatGPT效果一致 */}
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
                              rehypePlugins={[rehypeHighlight]}
                              components={{
                                h1: ({ children }) => <h1 className="text-xl font-bold text-gray-900 mt-3 mb-2 border-b border-gray-200 pb-1">{children}</h1>,
                                h2: ({ children }) => <h2 className="text-lg font-bold text-gray-800 mt-2.5 mb-1.5">{children}</h2>,
                                h3: ({ children }) => <h3 className="text-base font-semibold text-gray-800 mt-2 mb-1">{children}</h3>,
                                p: ({ children }) => <p className="my-1.5 leading-relaxed text-gray-700 m-0">{children}</p>,
                                ul: ({ children }) => <ul className="list-disc pl-5 my-1.5 space-y-1 text-gray-700">{children}</ul>,
                                ol: ({ children }) => <ol className="list-decimal pl-5 my-1.5 space-y-1 text-gray-700">{children}</ol>,
                                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                                strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                                code: ({ className, children }) => {
                                  const isInline = !className
                                  return isInline 
                                    ? <code className="px-1.5 py-0.5 rounded text-sm font-mono bg-gray-100 text-green-600">{children}</code>
                                    : <code className="block p-3 rounded-lg text-sm font-mono bg-gray-900 text-green-400 overflow-x-auto my-2">{children}</code>
                                },
                                pre: ({ children }) => <pre className="m-0 p-0">{children}</pre>,
                                blockquote: ({ children }) => <blockquote className="border-l-4 border-blue-400 pl-3 my-2 italic text-gray-600 bg-blue-50 py-1 pr-2 rounded">{children}</blockquote>,
                                a: ({ href, children }) => <a href={href} className="text-blue-600 hover:text-blue-800 underline">{children}</a>,
                                table: ({ children }) => <table className="min-w-full border border-gray-300 my-2 rounded">{children}</table>,
                                th: ({ children }) => <th className="border border-gray-300 px-3 py-1.5 bg-gray-100 font-semibold text-left">{children}</th>,
                                td: ({ children }) => <td className="border border-gray-300 px-3 py-1.5">{children}</td>,
                                hr: () => <hr className="my-3 border-gray-200" />,
                                br: () => <br />,
                              }}
                            >
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 px-4 py-3 rounded-lg rounded-bl-none">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0s' }}></span>
                        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                        <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* 输入框区域 */}
            <div className="p-4 bg-white border-t border-slate-200">
              <div className="flex gap-3 items-end">
                <textarea
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="聊聊你的问题，支持 Markdown 格式输入..."
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1677ff] transition-all resize-none min-h-[56px] max-h-[150px]"
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                  disabled={isChatLoading}
                  rows={1}
                />
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  size="large"
                  className="h-[56px] px-6 rounded-lg bg-[#1677ff] hover:bg-[#4096ff] transition-all"
                  onClick={handleSendMessage}
                  loading={isChatLoading}
                >
                  发送
                </Button>
              </div>
              <p className="text-xs text-slate-400 mt-2 pl-1">按 Enter 发送，Shift + Enter 换行，支持 Markdown 格式</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'salary',
      label: (
        <div className="flex items-center gap-2 px-2">
          <span>💰</span>
          <span>窝囊费￥￥</span>
        </div>
      ),
      children: (
        <div className="space-y-6 fade-in-up">
          <Card 
            title={
              <div className="flex items-center gap-3">
                <span className="text-2xl">💰</span>
                <span className="font-semibold text-lg">窝囊费￥￥ - Offer对比神器</span>
              </div>
            } 
            className="card-elevated"
            styles={{ body: { padding: '24px' } }}
          >
            <div className="space-y-4 mb-6">
              <div className="flex flex-wrap gap-3 items-center">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newColumnName}
                    onChange={(e) => setNewColumnName(e.target.value)}
                    placeholder="输入新Offer名称..."
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 w-40"
                  />
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      if (newColumnName.trim()) {
                        const newId = `col-${Date.now()}`
                        setSalaryColumns([...salaryColumns, { id: newId, name: newColumnName.trim() }])
                        setSalaryRows(salaryRows.map(row => ({
                          ...row,
                          values: [...row.values, '']
                        })))
                        setNewColumnName('')
                      }
                    }}
                  >
                    新增Offer列
                  </Button>
                </div>
                <div className="h-6 w-px bg-slate-300"></div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newRowName}
                    onChange={(e) => setNewRowName(e.target.value)}
                    placeholder="输入对比项名称..."
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 w-40"
                  />
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => {
                      if (newRowName.trim()) {
                        setSalaryRows([...salaryRows, {
                          id: `row-${Date.now()}`,
                          rowName: newRowName.trim(),
                          values: new Array(salaryColumns.length).fill('')
                        }])
                        setNewRowName('')
                      }
                    }}
                  >
                    新增对比行
                  </Button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {salaryColumns.map((col, colIndex) => (
                      <th 
                        key={col.id} 
                        className={`border border-slate-300 px-4 py-3 text-center font-semibold ${
                          colIndex === 0 
                            ? 'bg-slate-100 text-slate-700 w-40' 
                            : 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2">
                          {col.name}
                          {colIndex > 1 && (
                            <button
                              className="text-red-400 hover:text-red-600 text-xs"
                              onClick={() => {
                                setSalaryColumns(salaryColumns.filter((_, i) => i !== colIndex))
                                setSalaryRows(salaryRows.map(row => ({
                                  ...row,
                                  values: row.values.filter((_, i) => i !== colIndex)
                                })))
                              }}
                            >
                              <DeleteOutlined />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {salaryRows.map((row, rowIndex) => (
                    <tr key={row.id} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      {row.values.map((value, colIndex) => (
                        <td key={`${row.id}-${colIndex}`} className="border border-slate-300 p-0">
                          {colIndex === 0 ? (
                            <div className="flex items-center gap-2 px-3 py-2">
                              <span className="font-medium text-slate-700 flex-1">{row.rowName}</span>
                              {rowIndex >= 6 && (
                                <button
                                  className="text-red-400 hover:text-red-600 text-xs"
                                  onClick={() => setSalaryRows(salaryRows.filter((_, i) => i !== rowIndex))}
                                >
                                  <DeleteOutlined />
                                </button>
                              )}
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={value}
                              onChange={(e) => {
                                const newRows = [...salaryRows]
                                newRows[rowIndex].values[colIndex] = e.target.value
                                setSalaryRows(newRows)
                              }}
                              placeholder="请输入..."
                              className="w-full px-3 py-2 bg-transparent focus:outline-none focus:bg-blue-50 transition-colors"
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center">
              <Button
                type="primary"
                size="large"
                danger
                icon={<ThunderboltOutlined />}
                loading={isComparingSalary}
                onClick={async () => {
                  setIsComparingSalary(true)
                  setSalaryComparisonResult('')
                  
                  const tableData: Record<string, any> = {}
                  salaryRows.forEach(row => {
                    tableData[row.rowName] = {}
                    salaryColumns.slice(1).forEach((col, idx) => {
                      tableData[row.rowName][col.name] = row.values[idx + 1] || '未填写'
                    })
                  })

                  const prompt = `
请你作为一个专业的职业顾问，根据以下Offer对比信息，帮我做出最终选择。要求：
1. 必须果断选择一个最好的Offer，不能模棱两可
2. 给出综合、总结性的理由，从薪资、发展、工作内容等多个维度分析
3. 语言要犀利直接，不要太官方
4. 使用Markdown格式输出

对比数据（JSON格式）：
${JSON.stringify(tableData, null, 2)}
                  `

                  try {
                    const response = await fetch('/api/chat/stream', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ message: prompt })
                    })

                    if (!response.body) throw new Error('No response body')
                    
                    const reader = response.body.getReader()
                    const decoder = new TextDecoder()
                    let fullText = ''

                    while (true) {
                      const { done, value } = await reader.read()
                      if (done) break
                      
                      const chunk = decoder.decode(value)
                      const lines = chunk.split('\n')
                      
                      for (const line of lines) {
                        if (line.startsWith('data: ')) {
                          try {
                            const data = JSON.parse(line.slice(6))
                            if (data.content) {
                              fullText += data.content
                              setSalaryComparisonResult(fullText)
                            }
                          } catch (e) {
                          }
                        }
                      }
                    }
                  } catch (error) {
                    setSalaryComparisonResult('❌ 调用AI服务失败，请检查Ollama是否正常运行')
                  } finally {
                    setIsComparingSalary(false)
                  }
                }}
                className="h-12 px-8 text-lg font-medium rounded-xl"
                style={{
                  background: 'linear-gradient(135deg, #EF4444, #F97316)',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(239, 68, 68, 0.4)',
                }}
              >
                🔥 解决纠结 - AI帮你选
              </Button>
            </div>
          </Card>

          {(salaryComparisonResult || isComparingSalary) && (
            <Card 
              title={
                <div className="flex items-center gap-3">
                  <RobotOutlined style={{ color: '#7C3AED' }} />
                  <span className="font-semibold">AI 终极建议</span>
                  {isComparingSalary && <Spin size="small" className="ml-2" />}
                </div>
              } 
              className="card-elevated scale-in"
              styles={{ body: { padding: '28px' } }}
            >
              <div 
                className="prose max-w-none min-h-[100px]"
                style={{
                  background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.03), rgba(236, 72, 153, 0.02))',
                  borderRadius: '12px',
                  padding: '24px',
                }}
              >
                {isComparingSalary && !salaryComparisonResult ? (
                  <div className="flex items-center gap-3 text-slate-500">
                    <Spin />
                    <span>AI 正在深度分析中，帮你摆脱纠结...</span>
                  </div>
                ) : (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={{
                      h1: ({ children }) => <h1 className="text-xl font-bold text-gray-900 mt-3 mb-2 border-b border-gray-200 pb-1">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-lg font-bold text-gray-800 mt-2.5 mb-1.5">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-base font-semibold text-gray-800 mt-2 mb-1">{children}</h3>,
                      p: ({ children }) => <p className="my-1.5 leading-relaxed text-gray-700 m-0">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc pl-5 my-1.5 space-y-1 text-gray-700">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-5 my-1.5 space-y-1 text-gray-700">{children}</ol>,
                      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                      strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                      code: ({ className, children }) => {
                        const isInline = !className
                        return isInline 
                          ? <code className="px-1.5 py-0.5 rounded text-sm font-mono bg-gray-100 text-green-600">{children}</code>
                          : <code className="block p-3 rounded-lg text-sm font-mono bg-gray-900 text-green-400 overflow-x-auto my-2">{children}</code>
                      },
                      pre: ({ children }) => <pre className="m-0 p-0">{children}</pre>,
                      blockquote: ({ children }) => <blockquote className="border-l-4 border-purple-400 pl-3 my-2 italic text-gray-600 bg-purple-50 py-1 pr-2 rounded">{children}</blockquote>,
                    }}
                  >
                    {salaryComparisonResult}
                  </ReactMarkdown>
                )}
              </div>
            </Card>
          )}
        </div>
      ),
    },
    {
      key: 'timeline',
      label: (
        <div className="flex items-center gap-2 px-2">
          <CompassOutlined />
          <span>简历时光机</span>
        </div>
      ),
      children: (
        <div className="space-y-6 fade-in-up">
          <Card className="card-elevated" styles={{ body: { padding: '20px 28px' } }}>
            <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <DatabaseOutlined style={{ color: '#2563EB' }} />
                  <span className="text-slate-700 font-semibold">简历时光机</span>
                </div>
                <Tag color="blue" className="px-3 py-1">
                  {resumeVersions.length} 个版本
                </Tag>
                <Tag 
                  color="success"
                  className="px-3 py-1"
                >
                  SQLite 持久化
                </Tag>
              </div>
              <div className="flex items-center gap-3">
                {isLoadingVersions ? (
                  <div className="flex items-center gap-2">
                    <Spin size="small" />
                    <span className="text-sm text-slate-500">加载中...</span>
                  </div>
                ) : (
                  <span className="text-sm text-slate-500 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    已连接
                  </span>
                )}
                <Button 
                  size="small" 
                  onClick={loadResumeVersions}
                  disabled={isLoadingVersions}
                  icon={<SyncOutlined />}
                >
                  刷新
                </Button>
              </div>
            </div>

            {resumeVersions.length > 0 ? (
              <>
                <div className="flex items-center gap-3 mb-6 overflow-x-auto pb-2">
                  <span className="text-slate-500 font-medium whitespace-nowrap">切换版本：</span>
                  {resumeVersions.slice(0, 8).map((version) => (
                    <div
                      key={version.id}
                      className={`group relative whitespace-nowrap px-4 py-2 rounded-xl text-sm cursor-pointer transition-all duration-100 flex-shrink-0 ${
                        currentVersionId === version.id
                          ? 'text-white shadow-lg scale-105'
                          : 'bg-white text-slate-600 hover:shadow-md border border-slate-100'
                      }`}
                      style={currentVersionId === version.id ? { background: 'linear-gradient(135deg, #2563EB, #3B82F6)' } : {}}
                      onClick={() => switchToVersion(version.id)}
                    >
                      <span className="font-semibold">v{version.version}</span>
                      <span className="ml-2 text-xs opacity-75">
                        {new Date(version.timestamp).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteVersion(version.id)
                        }}
                        className={`ml-2 opacity-0 group-hover:opacity-100 transition-opacity ${
                          currentVersionId === version.id ? 'text-white hover:text-red-200' : 'text-slate-400 hover:text-red-500'
                        }`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {currentVersionId && (
                  <div 
                    className="mb-6 p-4 rounded-xl border"
                    style={{ 
                      background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.02), rgba(59, 130, 246, 0.01))',
                      borderColor: 'rgba(37, 99, 235, 0.15)',
                    }}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-3 text-sm">
                      <div className="flex items-center gap-6">
                        <span className="text-slate-500">
                          <span className="text-slate-400">📄 文件名：</span>
                          <span className="text-slate-700 font-semibold">{resumeVersions.find(v => v.id === currentVersionId)?.filename}</span>
                        </span>
                        <span className="text-slate-500">
                          <span className="text-slate-400">⏰ 解析时间：</span>
                          <span className="text-slate-700 font-semibold">
                            {new Date(resumeVersions.find(v => v.id === currentVersionId)?.timestamp || 0).toLocaleString('zh-CN')}
                          </span>
                        </span>
                      </div>
                      <Tag 
                        className="px-3 py-1 font-medium"
                        style={{ 
                          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.05))',
                          borderColor: 'rgba(37, 99, 235, 0.3)',
                          color: '#2563EB',
                        }}
                      >
                        当前版本 v{resumeVersions.find(v => v.id === currentVersionId)?.version || '-'}
                      </Tag>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <ClockCircleOutlined className="text-4xl mb-3 text-slate-300" />
                <p>暂无简历版本，请先上传并解析简历</p>
              </div>
            )}
          </Card>

          {parsedResult ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card 
                title={
                  <div className="flex items-center gap-3">
                    <TableOutlined style={{ color: '#2563EB' }} />
                    <span className="font-semibold">结构化里程碑</span>
                  </div>
                } 
                className="card-elevated scale-in"
                styles={{ body: { padding: '20px' } }}
              >
                {renderStructuredTable()}
              </Card>
              
              <Card 
                title={
                  <div className="flex items-center gap-3">
                    <FileTextOutlined style={{ color: '#10B981' }} />
                    <span className="font-semibold">简历原文</span>
                  </div>
                } 
                className="card-elevated scale-in"
                styles={{ body: { padding: '20px' } }}
              >
                <div className="prose max-w-none h-[500px] overflow-y-auto">
                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-sm">
                    {parsedResult.content}
                  </p>
                </div>
                <div className="flex items-center justify-end text-sm text-slate-400 gap-2 mt-4 pt-4 border-t border-slate-100">
                  <RobotOutlined />
                  <span>由 AI 智能解析 · Qwen 3.5</span>
                </div>
              </Card>
            </div>
          ) : (
            <Card 
              className="card-elevated"
              styles={{ body: { padding: '64px' } }}
            >
              <div className="flex flex-col items-center justify-center py-16">
                <div 
                  className="w-24 h-24 rounded-2xl flex items-center justify-center mb-6"
                  style={{ background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(59, 130, 246, 0.04))' }}
                >
                  <CompassOutlined className="text-5xl" style={{ color: '#2563EB' }} />
                </div>
                <h3 className="text-2xl font-bold text-slate-700 mb-3" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  欢迎使用简历时光机
                </h3>
                <p className="text-slate-500 text-center max-w-md mb-6">
                  请先在「上传简历」标签页上传并解析您的简历，即可在此同时查看结构化里程碑和原文预览
                </p>
              </div>
            </Card>
          )}
        </div>
      ),
    },
  ]

  return (
    <div 
      className="py-8 px-2 -mx-4 -my-4 min-h-screen"
      style={{ 
        background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 50%, #F1F5F9 100%)',
      }}
    >
      {/* Modern Hero Section */}
      <div className="relative mb-12">
        <div 
          className="relative overflow-hidden rounded-3xl"
        >
          <div className="absolute inset-0 overflow-hidden">
            <div 
              className="absolute -top-40 -right-40 w-80 h-80 rounded-full opacity-20 blur-3xl animate-pulse"
              style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}
            ></div>
            <div 
              className="absolute top-20 -left-20 w-60 h-60 rounded-full opacity-15 blur-3xl animate-pulse"
              style={{ background: 'linear-gradient(135deg, #EC4899, #F97316)', animationDelay: '1s' }}
            ></div>
            <div 
              className="absolute -bottom-30 right-1/4 w-72 h-72 rounded-full opacity-10 blur-3xl animate-pulse"
              style={{ background: 'linear-gradient(135deg, #10B981, #06B6D4)', animationDelay: '2s' }}
            ></div>
          </div>

          <div className="relative z-10 px-12 py-16">
            <div className="flex flex-col items-center justify-center mb-8">
              <div 
                className="w-28 h-28 rounded-3xl flex items-center justify-center overflow-hidden mb-4"
                style={{ 
                  background: 'linear-gradient(135deg, #0C4A6D 0%, #0284C7 50%, #0891B2 100%)',
                  boxShadow: '0 12px 48px rgba(6, 182, 212, 0.35)',
                }}
              >
                <svg width="64" height="64" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="14" cy="14" r="11" stroke="white" strokeWidth="1.5" fill="none" opacity="0.4"/>
                  <circle cx="14" cy="14" r="7" stroke="white" strokeWidth="1" fill="none" opacity="0.6"/>
                  <path d="M14 4 L16 10 L14 8 L12 10 Z" fill="#F97316"/>
                  <path d="M14 24 L16 18 L14 20 L12 18 Z" fill="white" opacity="0.9"/>
                  <path d="M4 14 L10 16 L8 14 L10 12 Z" fill="white" opacity="0.7"/>
                  <path d="M24 14 L18 16 L20 14 L18 12 Z" fill="white" opacity="0.7"/>
                  <circle cx="14" cy="14" r="2.5" fill="white"/>
                  <path d="M2 22 Q7 20 10 22 Q14 24 18 22 Q23 20 26 22" stroke="white" strokeWidth="1.5" fill="none" opacity="0.5"/>
                  <path d="M0 25 Q5 23 8 25 Q12 27 16 25 Q21 23 28 25" stroke="white" strokeWidth="1" fill="none" opacity="0.3"/>
                </svg>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center justify-between mt-6 ml-0">
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-bold text-base">🌊 AI 为您掌舵，从容航向职业彼岸</span>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-gray-900 font-bold text-base">AI 引擎</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" style={{ animationDelay: '0.5s' }}></span>
                  <span className="text-gray-900 font-bold text-base">SQLite 持久化</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" style={{ animationDelay: '1s' }}></span>
                  <span className="text-gray-900 font-bold text-base">流式响应</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" style={{ animationDelay: '1.5s' }}></span>
                  <span className="text-gray-900 font-bold text-base">Markdown 渲染</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* 人生路线图区块 - 灵动矢量图风格 */}
      <div className="mb-12 fade-in-up">
        <Card 
          title={
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HistoryOutlined style={{ color: '#2563EB', fontSize: '24px' }} />
                <span className="font-bold text-2xl bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">人生路线图</span>
              </div>
              {milestones.length === 0 && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <InfoCircleOutlined />
                  <span>当前展示为示例数据，添加里程碑后将自动替换为您的真实轨迹</span>
                </div>
              )}
            </div>
          }
          className="card-elevated shadow-2xl border-0"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          }}
        >
          {isLoadingMilestone ? (
            <div className="flex justify-center py-28">
              <Spin size="large" />
            </div>
          ) : (
            <div className="relative py-16 px-8 overflow-hidden rounded-2xl" style={{
              background: 'linear-gradient(180deg, #2E1065 0%, #1E3A8A 50%, #06B6D4 100%)'
            }}>
              {/* 星空背景 */}
              <div className="absolute inset-0">
                {/* 星星点点 */}
                {Array.from({ length: 100 }).map((_, i) => (
                  <div 
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full animate-twinkle"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 3}s`,
                      opacity: Math.random() * 0.7 + 0.3
                    }}
                  ></div>
                ))}
                {/* 流星 */}
                <div className="absolute top-1/4 left-1/5 w-20 h-0.5 bg-gradient-to-r from-white to-transparent transform -rotate-30 animate-meteor" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/3 right-1/4 w-16 h-0.5 bg-gradient-to-r from-white to-transparent transform -rotate-25 animate-meteor" style={{ animationDelay: '4s' }}></div>
              </div>

              {/* 山脉背景 - 30度陡峭登山斜坡，tan(30°)=0.577 */}
              <div className="absolute bottom-0 left-0 right-0 h-1/2">
                <svg viewBox="0 0 1200 300" className="w-full h-full" preserveAspectRatio="none">
                  <path d="M0,300 L1200,92 L1200,300 Z" fill="#1E293B" opacity="0.3"></path>
                  <path d="M0,300 L1200,102 L1200,300 Z" fill="#0F172A" opacity="0.4"></path>
                  {/* 松树 */}
                  {Array.from({ length: 15 }).map((_, i) => (
                    <polygon 
                      key={i}
                      points={`${80 * i + 50},${180 + Math.random() * 20} ${80 * i + 40},${190 + Math.random() * 20} ${80 * i + 60},${190 + Math.random() * 20}`} 
                      fill="#064E3B" 
                      opacity="0.6"
                    ></polygon>
                  ))}
                </svg>

                {/* 攀登的卡通小人 - 循环动画 */}
                <div 
                  className="absolute animate-climber"
                  style={{ 
                    transform: 'rotate(-30deg)', 
                    transformOrigin: 'bottom center',
                  }}
                >
                  <svg width="40" height="60" viewBox="0 0 40 60" fill="none">
                    {/* 头部 */}
                    <circle cx="20" cy="12" r="8" fill="#FFD7A0"/>
                    {/* 帽子 */}
                    <path d="M12,12 C12,7 16,4 20,4 C24,4 28,7 28,12 H12Z" fill="#F97316"/>
                    {/* 身体 */}
                    <path d="M15,22 L25,22 L28,40 L12,40 L15,22Z" fill="#2563EB"/>
                    {/* 背包 */}
                    <rect x="10" y="24" width="7" height="16" rx="2" fill="#9CA3AF"/>
                    {/* 左臂 */}
                    <path className="climber-arm-left" d="M15,25 L8,40" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round"/>
                    {/* 右臂 */}
                    <path className="climber-arm-right" d="M25,25 L32,33" stroke="#1E3A8A" strokeWidth="3" strokeLinecap="round"/>
                    {/* 左腿 */}
                    <path className="climber-leg-left" d="M14,40 L16,55 L13,58 L11,43 Z" fill="#1E3A8A"/>
                    {/* 右腿 */}
                    <path className="climber-leg-right" d="M26,40 L28,52 L25,56 L23,42 Z" fill="#1E3A8A"/>
                  </svg>
                </div>
              </div>
              

              
              {/* 里程碑节点 - 沿30度斜坡平行排列 */}
              <div className="relative h-[450px] z-10 min-w-[1200px]">
                {(milestones.length > 0 ? milestones : demoMilestones).map((item, index) => {
                  const xPos = `${10 + index * 20}%`
                  // 沿30度斜坡排列，匹配小人攀登路径的实际斜率
                  const yPos = `${80 - index * 10}%`
                  return (
                    <div 
                      key={index} 
                      className="absolute"
                      style={{ left: xPos, top: yPos, transform: 'translate(-50%, -50%)' }}
                    >
                      {/* 发光节点 */}
                      <div className="relative z-20">
                        <div className="w-6 h-6 rounded-full bg-cyan-300 shadow-glow animate-pulse-node"></div>
                        <div className="absolute inset-0 w-6 h-6 rounded-full bg-cyan-300 blur-md opacity-70 animate-pulse"></div>
                        {/* 时间年份显示 - 在节点下方 */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-xs font-medium text-cyan-200 whitespace-nowrap">
                          {item.period?.split('-')[0] || ''}
                        </div>
                      </div>

                      {/* 文字标签 - 统一显示在节点上方 */}
                      <div 
                        className={`absolute w-auto transition-all duration-300 hover:scale-110 cursor-pointer text-center group
                          ${index === 0 ? 'bottom-12 left-0 ml-4' : 
                            index === (milestones.length > 0 ? milestones.length : demoMilestones.length) - 1 ? 'bottom-12 right-0 mr-4' :
                            'bottom-12 left-1/2 -translate-x-1/2'}
                        `}>
                        {/* 时间标签 */}
                        {/* 标题 - 无时间显示 */}
                        <h3 className={`text-lg font-bold px-2 py-1 text-white drop-shadow-md`} style={{ color: '#FFFFFF' }}>
                          {item.location || ''}
                        </h3>

                        {/* 悬浮详情弹窗 - 统一显示在标签上方 */}
                        <div className={`absolute z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 
                          w-60 p-3 rounded-lg bg-slate-900/90 backdrop-blur-md border border-slate-700 shadow-xl
                          ${index === 0 ? 'left-0' : 
                            index === (milestones.length > 0 ? milestones.length : demoMilestones.length) - 1 ? 'right-0' : 
                            '-translate-x-1/2 left-1/2'}
                          bottom-full mb-3
                        `}>
                          <div className="space-y-2 text-left">
                            <div>
                              <div className="text-[10px] text-slate-400 mb-0.5 font-medium">时间</div>
                              <div className="text-white font-bold text-sm">{item.period || '未填写'}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400 mb-0.5 font-medium">地点</div>
                              <div className="text-white font-bold text-sm">{item.location || '未填写'}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400 mb-0.5 font-medium">职位/专业</div>
                              <div className="text-slate-200 text-xs">{item.role || '未填写'}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-slate-400 mb-0.5 font-medium">成就</div>
                              <div className="text-slate-300 text-xs line-clamp-3">{item.achievements || '未填写'}</div>
                            </div>
                            {item.salary && (
                              <div>
                                <div className="text-[10px] text-slate-400 mb-0.5 font-medium">薪资</div>
                                <div className="text-green-400 font-bold text-sm">{item.salary}</div>
                              </div>
                            )}
                            {item.notes && (
                              <div>
                                <div className="text-[10px] text-slate-400 mb-0.5 font-medium">备注</div>
                                <div className="text-slate-400 italic text-xs line-clamp-2">{item.notes}</div>
                              </div>
                            )}
                          </div>
                          
                          {/* 箭头 - 智能适配位置 */}
                          <div className={`absolute transform -translate-x-1/2 w-2.5 h-2.5 bg-slate-900/90 border border-slate-700 rotate-45
                            ${index === 0 ? 'left-[15%]' : 
                              index === (milestones.length > 0 ? milestones.length : demoMilestones.length) - 1 ? 'left-[85%]' : 
                              'left-1/2'}
                            bottom-[-5px] border-r-0 border-t-0
                          `}></div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </Card>
      </div>
      
      {/* Tabs - Feature Rich Content */}
      <Tabs 
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems} 
        size="large"
        style={{ marginBottom: '24px' }}
      />
    </div>
  )
}

export default Workbench
