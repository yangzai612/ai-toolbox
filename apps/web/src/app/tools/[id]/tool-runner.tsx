'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import type { ToolDefinitionDto, ToolRunResult } from '@ai-toolbox/shared';
import { runTool } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export function ToolRunner({ tool }: { tool: ToolDefinitionDto }) {
  const [input, setInput] = useState('');
  const [params, setParams] = useState<Record<string, string | number>>(() => {
    const init: Record<string, string | number> = {};
    for (const p of tool.params) {
      if (p.default !== undefined) init[p.key] = p.default;
    }
    return init;
  });
  const [result, setResult] = useState<ToolRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onRun = () => {
    setError(null);
    setResult(null);
    startTransition(async () => {
      try {
        const r = await runTool(tool.id, input, params);
        setResult(r);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    });
  };

  const onCopy = async () => {
    if (result?.output) await navigator.clipboard.writeText(result.output);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-[color:var(--muted-foreground)] hover:underline">
            ← 工具列表
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight mt-1">{tool.name}</h1>
          <p className="text-sm text-[color:var(--muted-foreground)] mt-1">{tool.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">输入</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{tool.inputLabel}</Label>
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tool.inputPlaceholder}
                rows={10}
                className="font-mono text-sm"
              />
            </div>

            {tool.params.length > 0 && (
              <>
                <Separator />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tool.params.map((p) => (
                    <div key={p.key} className="space-y-1.5">
                      <Label>{p.label}</Label>
                      {p.type === 'select' && p.options ? (
                        <Select
                          value={String(params[p.key] ?? '')}
                          onValueChange={(v) => setParams((s) => ({ ...s, [p.key]: v }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {p.options.map((o) => (
                              <SelectItem key={o.value} value={o.value}>
                                {o.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : p.type === 'number' ? (
                        <Input
                          type="number"
                          min={p.min}
                          max={p.max}
                          step={p.step ?? 1}
                          value={String(params[p.key] ?? '')}
                          onChange={(e) =>
                            setParams((s) => ({ ...s, [p.key]: Number(e.target.value) }))
                          }
                        />
                      ) : (
                        <Input
                          value={String(params[p.key] ?? '')}
                          onChange={(e) => setParams((s) => ({ ...s, [p.key]: e.target.value }))}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="flex items-center gap-2">
              <Button onClick={onRun} disabled={isPending || input.trim().length === 0}>
                {isPending ? '运行中...' : '运行'}
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setInput('');
                  setResult(null);
                  setError(null);
                }}
              >
                清空
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              输出
              {result && (
                <span className="text-xs font-normal text-[color:var(--muted-foreground)]">
                  {result.latencyMs} ms · {result.status}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {error && (
              <pre className="text-sm text-[color:var(--destructive)] whitespace-pre-wrap">
                {error}
              </pre>
            )}
            {!result && !error && (
              <p className="text-sm text-[color:var(--muted-foreground)]">运行后这里会显示结果。</p>
            )}
            {result && (
              <>
                <pre className="text-sm whitespace-pre-wrap font-mono bg-[color:var(--muted)] rounded-md p-3 max-h-[480px] overflow-auto">
                  {result.status === 'success' ? result.output : result.errorMessage}
                </pre>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={onCopy}>
                    复制
                  </Button>
                  <Button size="sm" variant="ghost" onClick={onRun} disabled={isPending}>
                    重试
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
