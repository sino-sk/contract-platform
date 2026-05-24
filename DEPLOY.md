# 合同管理平台 - 部署指南

## 📋 部署前准备

确保你已经：
1. ✅ 有一个 Supabase 项目
2. ✅ 有一个 GitHub 账户
3. ✅ 有一个 Vercel 账户（免费版即可）

## 🚀 完整部署步骤

### 第一步：安装 Git（如果还没有）

**Windows 用户：**
1. 访问 https://git-scm.com/download/win
2. 下载并安装 Git
3. 重启终端

### 第二步：初始化 Git 仓库

在项目目录（`c:\solo agent`）中打开终端，运行：

```bash
# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 第一次提交
git commit -m "Initial commit - 合同管理平台"
```

### 第三步：创建 GitHub 仓库

1. 访问 https://github.com/new
2. 填写仓库名称：`contract-platform`（或你喜欢的名字）
3. 选择 **Public** 或 **Private**
4. **不要**勾选 "Initialize this repository with..."
5. 点击 **Create repository**

### 第四步：推送代码到 GitHub

在 GitHub 仓库页面，复制提供的命令并运行：

```bash
# 添加远程仓库（替换为你的用户名和仓库名）
git remote add origin https://github.com/你的用户名/仓库名.git

# 重命名分支为 main
git branch -M main

# 推送代码
git push -u origin main
```

### 第五步：部署到 Vercel

1. 访问 https://vercel.com 并登录
2. 点击 **New Project** 按钮
3. 选择你刚刚推送的 GitHub 仓库
4. 点击 **Import**

### 第六步：配置环境变量

在 Vercel 项目设置页面：

1. 找到 **Environment Variables** 部分
2. 添加以下环境变量：

```
VITE_SUPABASE_URL=https://httfrvishwwavosynkej.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0dGZydmlzaHd3YXZvc3lua2VqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MTc4NzUsImV4cCI6MjA5NTE5Mzg3NX0.8eQo8A49a1EAmU5Lg0YgslO0wsa6pY1U-1nKgdY34So
```

**注意：** 确保不要添加引号！

### 第七步：完成部署

1. 点击 **Deploy** 按钮
2. 等待 1-2 分钟，部署完成！
3. 你会得到一个类似 `https://contract-platform-abc123.vercel.app` 的网址

## 🎉 部署完成！

现在你可以：
- 分享 Vercel 链接给乙方
- 无需电脑一直开着
- 全球访问

## 📝 重要说明

### Supabase 配置

**不要忘记在 Supabase 中配置！**

1. 在 Supabase 中运行 SQL：[supabase/migrations/20240101000000_initial_schema.sql](supabase/migrations/20240101000000_initial_schema.sql)
2. 创建名为 `contracts` 的 Storage 存储桶（公开）
3. 配置 Storage 的权限策略

### 更新代码后重新部署

只需推送到 GitHub，Vercel 会自动重新部署：

```bash
git add .
git commit -m "Update something"
git push
```

## 🔐 安全提示

- 不要将 `.env` 文件提交到 Git（已在 `.gitignore` 中）
- 在 Vercel 中设置环境变量是安全的
- anon key 可以安全地暴露在客户端

## 🆘 遇到问题？

1. 检查 Vercel 的部署日志
2. 确保环境变量正确
3. 确认 Supabase 表已创建
4. 检查 Storage 权限配置
