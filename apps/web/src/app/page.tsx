import Link from 'next/link';
import { fetchTools } from '@/lib/api';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const CATEGORY_LABEL: Record<string, string> = {
  text: '文本',
  dev: '开发',
  data: '数据',
};

export default async function HomePage() {
  let tools: Awaited<ReturnType<typeof fetchTools>> = [];
  let error: string | null = null;
  try {
    tools = await fetchTools();
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">工具列表</h1>
        <p className="text-sm text-[color:var(--muted-foreground)] mt-1">
          挑一个工具，粘贴内容，一键生成结果。
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-[color:var(--destructive)]/40 bg-[color:var(--destructive)]/5 p-4 text-sm">
          无法连接后端 API：{error}
          <br />
          请确认 NestJS（端口 3001）已启动：
          <code className="font-mono"> pnpm --filter api dev</code>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <Link key={tool.id} href={`/tools/${tool.id}`}>
            <Card className="h-full transition-colors hover:border-[color:var(--ring)]">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{tool.name}</CardTitle>
                  <Badge variant="secondary">{CATEGORY_LABEL[tool.category] ?? tool.category}</Badge>
                </div>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
