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

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  inputLabel: string;
  inputPlaceholder: string;
  params: ToolParamField[];
  // 走模型的工具用 buildPrompt；本地确定性工具用 execute；二者必须有其一。
  buildPrompt?: (input: string, params: Record<string, string | number>) => string;
  execute?: (
    input: string,
    params: Record<string, string | number>,
  ) => string | Promise<string>;
}

export interface ToolRunRecord {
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
