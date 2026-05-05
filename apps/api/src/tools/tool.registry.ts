import { Injectable, NotFoundException } from '@nestjs/common';
import type { ToolDefinition } from './tool.types';

@Injectable()
export class ToolRegistry {
  private readonly tools: ToolDefinition[] = [
    {
      id: 'polish',
      name: '文本润色',
      description: '让文字更通顺、更专业或更口语化',
      category: 'text',
      inputLabel: '原文',
      inputPlaceholder: '粘贴你想润色的文本...',
      params: [
        {
          key: 'style',
          label: '风格',
          type: 'select',
          default: 'professional',
          options: [
            { label: '更专业', value: 'professional' },
            { label: '更口语', value: 'casual' },
            { label: '更精炼', value: 'concise' },
          ],
        },
      ],
      buildPrompt: (input, params) =>
        `请按照"${params.style}"风格润色下面的文本，保持原意，仅返回润色后的内容：\n\n${input}`,
    },
    {
      id: 'summarize',
      name: '总结要点',
      description: '把长文章压缩成要点 / 行动项',
      category: 'text',
      inputLabel: '长文本',
      inputPlaceholder: '粘贴需要总结的文本...',
      params: [
        {
          key: 'bullets',
          label: '要点数量',
          type: 'number',
          default: 5,
          min: 3,
          max: 15,
          step: 1,
        },
      ],
      buildPrompt: (input, params) =>
        `请用中文将下面的文本总结为约 ${params.bullets} 条要点，使用 markdown 列表：\n\n${input}`,
    },
    {
      id: 'translate',
      name: '中英翻译',
      description: '在中英之间翻译，保留 markdown / 代码块',
      category: 'text',
      inputLabel: '待翻译文本',
      inputPlaceholder: '粘贴需要翻译的文本...',
      params: [
        {
          key: 'target',
          label: '目标语言',
          type: 'select',
          default: 'en',
          options: [
            { label: '英文', value: 'en' },
            { label: '中文', value: 'zh' },
          ],
        },
      ],
      buildPrompt: (input, params) =>
        `Translate the following text to ${params.target === 'en' ? 'English' : 'Simplified Chinese'}. Preserve markdown and code blocks. Only return the translation.\n\n${input}`,
    },
    {
      id: 'regex',
      name: '正则生成器',
      description: '描述需求 → 生成正则 + 示例 + 解释',
      category: 'dev',
      inputLabel: '需求描述',
      inputPlaceholder: '例如：匹配邮箱 / 匹配中国手机号',
      params: [
        {
          key: 'flavor',
          label: '正则方言',
          type: 'select',
          default: 'js',
          options: [
            { label: 'JavaScript', value: 'js' },
            { label: 'Python', value: 'python' },
            { label: 'POSIX', value: 'posix' },
          ],
        },
      ],
      buildPrompt: (input, params) =>
        `根据下面的需求，生成 ${params.flavor} 风格的正则表达式。\n输出格式：\n1. 正则（用代码块）\n2. 解释\n3. 3 个匹配示例 + 2 个不匹配示例\n\n需求：${input}`,
    },
    {
      id: 'sql',
      name: '自然语言转 SQL',
      description: '描述查询需求，生成 SQL 语句',
      category: 'data',
      inputLabel: '查询需求 + 表结构',
      inputPlaceholder: '描述需求和相关表结构...',
      params: [
        {
          key: 'dialect',
          label: 'SQL 方言',
          type: 'select',
          default: 'postgres',
          options: [
            { label: 'PostgreSQL', value: 'postgres' },
            { label: 'MySQL', value: 'mysql' },
            { label: 'SQLite', value: 'sqlite' },
          ],
        },
      ],
      buildPrompt: (input, params) =>
        `请根据以下需求生成 ${params.dialect} 的 SQL，先输出 SQL 代码块，再用一句话解释。\n\n${input}`,
    },
    {
      id: 'json',
      name: 'JSON 转换',
      description: '格式化 / 压缩 / 转义 / 反转义，本地直接处理，不走模型',
      category: 'data',
      inputLabel: 'JSON 输入',
      inputPlaceholder: '粘贴 JSON 字符串，例如 {"a":1,"b":[2,3]}',
      params: [
        {
          key: 'mode',
          label: '模式',
          type: 'select',
          default: 'format',
          options: [
            { label: '格式化', value: 'format' },
            { label: '压缩', value: 'minify' },
            { label: '转义为字符串', value: 'escape' },
            { label: '反转义', value: 'unescape' },
          ],
        },
        {
          key: 'indent',
          label: '缩进空格数',
          type: 'number',
          default: 2,
          min: 0,
          max: 8,
          step: 1,
        },
      ],
      execute: (input, params) => {
        const mode = String(params.mode ?? 'format');
        const text = input.trim();
        if (!text) throw new Error('输入为空');

        if (mode === 'escape') {
          return JSON.stringify(text);
        }
        if (mode === 'unescape') {
          try {
            const parsed: unknown = JSON.parse(text);
            if (typeof parsed === 'string') return parsed;
            throw new Error('反转义需要输入一个 JSON 字符串字面量（带外层引号）');
          } catch (e) {
            throw new Error(
              `反转义失败：${e instanceof Error ? e.message : String(e)}`,
            );
          }
        }

        let parsed: unknown;
        try {
          parsed = JSON.parse(text);
        } catch (e) {
          throw new Error(
            `JSON 解析失败：${e instanceof Error ? e.message : String(e)}`,
          );
        }

        if (mode === 'minify') return JSON.stringify(parsed);
        const indent = Math.max(0, Math.min(8, Number(params.indent ?? 2) || 0));
        return JSON.stringify(parsed, null, indent);
      },
    },
    {
      id: 'code-explain',
      name: '代码解释',
      description: '解释代码做了什么 + 给改进建议',
      category: 'dev',
      inputLabel: '代码',
      inputPlaceholder: '粘贴代码片段...',
      params: [
        {
          key: 'depth',
          label: '解释深度',
          type: 'select',
          default: 'normal',
          options: [
            { label: '简短', value: 'short' },
            { label: '正常', value: 'normal' },
            { label: '详细', value: 'deep' },
          ],
        },
      ],
      buildPrompt: (input, params) =>
        `请用中文解释下面这段代码（深度：${params.depth}），并在末尾给出 1-3 条改进建议：\n\n${input}`,
    },
  ];

  list(): ToolDefinition[] {
    return this.tools;
  }

  getOrThrow(id: string): ToolDefinition {
    const tool = this.tools.find((t) => t.id === id);
    if (!tool) throw new NotFoundException(`Tool not found: ${id}`);
    return tool;
  }
}
