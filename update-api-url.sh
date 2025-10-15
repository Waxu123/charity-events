#!/bin/bash

# 更新API地址脚本
# 使用方法: ./update-api-url.sh <新的API地址>
# 例如: ./update-api-url.sh https://qmeng15-charity-api.herokuapp.com

if [ -z "$1" ]; then
    echo "❌ 错误: 请提供API地址"
    echo "使用方法: ./update-api-url.sh <API地址>"
    echo "例如: ./update-api-url.sh https://qmeng15-charity-api.herokuapp.com"
    exit 1
fi

NEW_API_URL=$1

echo "🔄 开始更新API地址..."
echo "新地址: $NEW_API_URL"
echo ""

# 备份文件
echo "📦 创建备份..."
mkdir -p backups
cp client/js/index.js backups/index.js.bak
cp client/js/events.js backups/events.js.bak
cp client/js/event-detail-page.js backups/event-detail-page.js.bak
cp client/js/register.js backups/register.js.bak
cp admin/js/admin.js backups/admin.js.bak
echo "✅ 备份完成 (保存在 backups/ 文件夹)"
echo ""

# 更新 client/js/index.js
echo "📝 更新 client/js/index.js..."
if [ -f "client/js/index.js" ]; then
    sed -i.tmp "s|const API_BASE_URL = '.*'|const API_BASE_URL = '$NEW_API_URL'|g" client/js/index.js
    rm -f client/js/index.js.tmp
    echo "✅ 完成"
else
    echo "⚠️  文件不存在，跳过"
fi

# 更新 client/js/events.js
echo "📝 更新 client/js/events.js..."
if [ -f "client/js/events.js" ]; then
    sed -i.tmp "s|const API_BASE_URL = '.*'|const API_BASE_URL = '$NEW_API_URL'|g" client/js/events.js
    rm -f client/js/events.js.tmp
    echo "✅ 完成"
else
    echo "⚠️  文件不存在，跳过"
fi

# 更新 client/js/event-detail-page.js
echo "📝 更新 client/js/event-detail-page.js..."
if [ -f "client/js/event-detail-page.js" ]; then
    sed -i.tmp "s|const API_BASE_URL = '.*'|const API_BASE_URL = '$NEW_API_URL'|g" client/js/event-detail-page.js
    rm -f client/js/event-detail-page.js.tmp
    echo "✅ 完成"
else
    echo "⚠️  文件不存在，跳过"
fi

# 更新 client/js/register.js
echo "📝 更新 client/js/register.js..."
if [ -f "client/js/register.js" ]; then
    sed -i.tmp "s|const API_BASE_URL = '.*'|const API_BASE_URL = '$NEW_API_URL'|g" client/js/register.js
    rm -f client/js/register.js.tmp
    echo "✅ 完成"
else
    echo "⚠️  文件不存在，跳过"
fi

# 更新 admin/js/admin.js
echo "📝 更新 admin/js/admin.js..."
if [ -f "admin/js/admin.js" ]; then
    sed -i.tmp "s|const API_BASE_URL = '.*'|const API_BASE_URL = '$NEW_API_URL'|g" admin/js/admin.js
    rm -f admin/js/admin.js.tmp
    echo "✅ 完成"
else
    echo "⚠️  文件不存在，跳过"
fi

echo ""
echo "🎉 所有文件更新完成！"
echo ""
echo "📋 已更新的文件:"
echo "  - client/js/index.js"
echo "  - client/js/events.js"
echo "  - client/js/event-detail-page.js"
echo "  - client/js/register.js"
echo "  - admin/js/admin.js"
echo ""
echo "💾 备份文件保存在: backups/"
echo ""
echo "🚀 下一步:"
echo "  1. 检查更新是否正确"
echo "  2. 上传这些文件到cPanel"
echo "  3. 测试网站功能"

