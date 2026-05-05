import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ToolRegistry } from './tool.registry';
import type { ToolRunRecord } from './tool.types';

@Injectable()
export class ToolsService {
  private readonly logger = new Logger(ToolsService.name);
  // TODO: 接入 Postgres 后改为持久化存储；先放内存方便联调
  private readonly history: ToolRunRecord[] = [];

  constructor(private readonly registry: ToolRegistry) {}

  list() {
    return this.registry.list().map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      params: t.params,
      inputLabel: t.inputLabel,
      inputPlaceholder: t.inputPlaceholder,
    }));
  }

  async run(toolId: string, input: string, params: Record<string, string | number> = {}) {
    const tool = this.registry.getOrThrow(toolId);
    const merged = { ...defaultsOf(tool), ...params };

    const startedAt = Date.now();
    try {
      const output = tool.execute
        ? await tool.execute(input, merged)
        : await this.callModel(tool.buildPrompt!(input, merged));
      const record: ToolRunRecord = {
        id: randomUUID(),
        toolId,
        input,
        params: merged,
        output,
        status: 'success',
        latencyMs: Date.now() - startedAt,
        createdAt: new Date().toISOString(),
      };
      this.history.unshift(record);
      return record;
    } catch (err) {
      const record: ToolRunRecord = {
        id: randomUUID(),
        toolId,
        input,
        params: merged,
        output: '',
        status: 'error',
        errorMessage: err instanceof Error ? err.message : String(err),
        latencyMs: Date.now() - startedAt,
        createdAt: new Date().toISOString(),
      };
      this.history.unshift(record);
      this.logger.error(`Tool ${toolId} failed: ${record.errorMessage}`);
      return record;
    }
  }

  recentHistory(limit = 50) {
    return this.history.slice(0, limit);
  }

  // 暂不调真实模型，先返回 mock；接 OpenAI/国内模型时把这里替换即可
  private async callModel(prompt: string): Promise<string> {
    await new Promise((r) => setTimeout(r, 200));
    return `【Mock 输出】\n收到的 prompt：\n\n${prompt}`;
  }
}

function defaultsOf(tool: ReturnType<ToolRegistry['getOrThrow']>) {
  const d: Record<string, string | number> = {};
  for (const p of tool.params) {
    if (p.default !== undefined) d[p.key] = p.default;
  }
  return d;
}
