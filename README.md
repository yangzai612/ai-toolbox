# AI 工具台 (AI Toolbox)

一个聚合多种 AI 小工具的工具台 MVP。

## 技术栈

- **前端**：Next.js 16 + React 19 + Tailwind CSS v4 + shadcn/ui
- **后端**：NestJS 11 + class-validator
- **共享**：`@ai-toolbox/shared` 共享 DTO/类型
- **包管理**：pnpm workspaces (monorepo)
- **Node**：>= 22

> Postgres / Redis / 真实模型调用 暂未接入（当前为内存存储 + Mock 输出），骨架已为接入预留位置。

## 目录结构

```
ai-toolbox/
├── apps/
│   ├── web/          Next.js (端口 3000)
│   └── api/          NestJS  (端口 3001, 前缀 /api)
├── packages/
│   └── shared/       前后端共享类型
├── pnpm-workspace.yaml
└── package.json
```

## 启动

```bash
cd ~/Desktop/ai-toolbox

# 一次性起 web + api
pnpm dev

# 或者分开起
pnpm --filter api dev          # http://localhost:3001/api
pnpm --filter web dev          # http://localhost:3000
```

> 第一次新开终端，nvm 会自动加载 Node 22（已写入 `~/.zshrc`）。

## 验证 API

```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/tools
curl -X POST http://localhost:3001/api/tools/polish/run \
  -H "Content-Type: application/json" \
  -d '{"input":"今天天气真好","params":{"style":"professional"}}'
```

## 已实现功能

- 工具列表页 `/`
- 通用工具运行页 `/tools/[id]`（输入 / 参数 / 输出 / 复制 / 重试 / 清空）
- 历史页 `/history`
- 设置页 `/settings`（占位）
- 后端：6 个内置工具（润色 / 总结 / 翻译 / 正则 / SQL / 代码解释）
- 后端：统一 `runTool` 入口（每加一个工具只需在 `tool.registry.ts` 加一条配置）

## 下一步（建议顺序）

1. **接真实模型**：在 `apps/api/src/tools/tools.service.ts` 的 `callModel` 里替换为 OpenAI / 国内模型 SDK。
2. **接 Postgres + Prisma**：把 `history` 改为持久化（表：`tool_runs`）。
3. **接 Redis 限流**：在 NestJS 加 throttler / 自写中间件，按 IP/userId 限流。
4. **加鉴权**：邮箱登录（NextAuth 或后端自实现 + cookie session）。
5. **加流式输出**：`/run` 改为 SSE 流，前端切换到流式渲染。
6. **加 BullMQ 队列**（仅当出现长任务时再做）。

## 加新工具的方式

在 `apps/api/src/tools/tool.registry.ts` 的 `tools` 数组里追加一条，无需改前端：

```ts
{
  id: 'my-tool',
  name: '我的工具',
  description: '...',
  category: 'text',
  inputLabel: '输入',
  inputPlaceholder: '...',
  params: [
    { key: 'mode', label: '模式', type: 'select', default: 'a', options: [...] },
  ],
  buildPrompt: (input, params) => `... ${params.mode} ...\n\n${input}`,
}
```

前端 `/tools/my-tool` 会自动出现该工具的运行页。
