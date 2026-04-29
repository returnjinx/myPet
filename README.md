# 班级宠物奖励系统

一个面向小朋友日常任务激励的小项目，包含：

- `apps/web`：孩子端，查看今日任务、班级宠物成长、奖励兑换。
- `apps/admin`：管理后台，配置任务、奖励、查看班级进度。
- `server`：`Node.js + Express + TypeScript` 后端接口。
- `database`：MySQL 建表与初始化数据脚本。

## 技术栈

- 前端：Vue 3 + TypeScript + Vite
- 后端：Node.js + Express + TypeScript
- 数据库：MySQL 8

## 启动方式

1. 安装依赖

```bash
npm install
```

2. 初始化 MySQL 数据库

```sql
source database/schema.sql;
source database/seed.sql;
```

3. 配置服务端环境变量

复制 `server/.env.example` 为 `server/.env`，按实际数据库信息修改。

4. 分别启动

```bash
npm run dev:server
npm run dev:web
npm run dev:admin
```

默认地址：

- 孩子端：`http://localhost:5180`
- 管理后台：`http://localhost:5174`
- 服务端：`http://localhost:3001`
