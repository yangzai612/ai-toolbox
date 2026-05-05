export type ToolCategory = 'text' | 'dev' | 'data';

export interface ToolParamField {
  key: string;
  label: string;
  type: 'select' | 'number' | 'text';
  default?: string | number;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
}

export interface ToolDefinitionDto {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  inputLabel: string;
  inputPlaceholder: string;
  params: ToolParamField[];
}

export interface ToolRunResult {
  id: string;
  toolId: string;
  input: string;
  params: Record<string, string | number>;
  output: string;
  status: 'success' | 'error';
  errorMessage?: string;
  latencyMs: number;
  createdAt: string;
}

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:3001/api';
