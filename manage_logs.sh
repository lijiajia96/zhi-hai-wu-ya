#!/bin/bash

LOG_DIR="/data00/lijia/ai-bb/backend/logs"
SERVER_LOG="$LOG_DIR/server.log"
MAX_LINES=100

# 创建日志目录
mkdir -p "$LOG_DIR"

case "$1" in
    "view")
        # 查看日志
        if [ -f "$SERVER_LOG" ]; then
            tail -n "${2:-$MAX_LINES}" "$SERVER_LOG"
        else
            echo "日志文件不存在: $SERVER_LOG"
        fi
        ;;
    
    "follow")
        # 实时追踪日志
        if [ -f "$SERVER_LOG" ]; then
            tail -f "$SERVER_LOG"
        else
            echo "日志文件不存在: $SERVER_LOG"
        fi
        ;;
    
    "clear")
        # 清空日志
        if [ -f "$SERVER_LOG" ]; then
            > "$SERVER_LOG"
            echo "日志已清空"
        else
            echo "日志文件不存在: $SERVER_LOG"
        fi
        ;;
    
    "status")
        # 查看服务状态
        PID=$(lsof -ti:8000 2>/dev/null | head -1)
        if [ -n "$PID" ]; then
            echo "后端服务正在运行，PID: $PID"
            echo "日志文件: $SERVER_LOG"
            echo "日志大小: $(du -h "$SERVER_LOG" 2>/dev/null | cut -f1)"
        else
            echo "后端服务未运行"
        fi
        ;;
    
    "restart")
        # 重启服务
        echo "正在重启后端服务..."
        lsof -ti:8000 | xargs -r kill -9 2>/dev/null
        sleep 1
        cd /data00/lijia/ai-bb/backend
        npm run dev > "$SERVER_LOG" 2>&1 &
        sleep 2
        PID=$(lsof -ti:8000 2>/dev/null | head -1)
        if [ -n "$PID" ]; then
            echo "服务重启成功，新PID: $PID"
        else
            echo "服务启动失败，请检查日志"
            tail -20 "$SERVER_LOG"
        fi
        ;;
    
    "errors")
        # 只看错误日志
        if [ -f "$SERVER_LOG" ]; then
            grep -i "error\|exception\|fail" "$SERVER_LOG" | tail -n "${2:-50}"
        else
            echo "日志文件不存在: $SERVER_LOG"
        fi
        ;;
    
    *)
        echo "日志管理工具"
        echo "使用方式: $0 [命令] [参数]"
        echo ""
        echo "命令列表:"
        echo "  view [行数]   查看最新日志（默认100行）"
        echo "  follow        实时追踪日志输出"
        echo "  errors [行数] 只看错误日志（默认50行）"
        echo "  status        查看服务状态和日志大小"
        echo "  clear         清空日志文件"
        echo "  restart       重启后端服务"
        echo ""
        echo "示例:"
        echo "  $0 view 50    # 查看最新50行日志"
        echo "  $0 follow     # 类似 tail -f"
        echo "  $0 errors     # 查看错误日志"
        ;;
esac