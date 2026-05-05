import type { ToolDefinitionDto, ToolRunResult } from '@ai-toolbox/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:3001/api';

export async function fetchTools(): Promise<ToolDefinitionDto[]> {
  const res = await fetch(`${API_BASE}/tools`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch tools: ${res.status}`);
  const data = (await res.json()) as { items: ToolDefinitionDto[] };
  return data.items;
}

export async function runTool(
  id: string,
  input: string,
  params: Record<string, string | number>,
): Promise<ToolRunResult> {
  const res = await fetch(`${API_BASE}/tools/${id}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input, params }),
  });
  if (!res.ok) throw new Error(`Tool run failed: ${res.status}`);
  return (await res.json()) as ToolRunResult;
}

export async function fetchHistory(limit = 50): Promise<ToolRunResult[]> {
  const res = await fetch(`${API_BASE}/tools/history/recent?limit=${limit}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to fetch history: ${res.status}`);
  const data = (await res.json()) as { items: ToolRunResult[] };
  return data.items;
}
