import { fetchHistory, fetchTools } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function HistoryPage() {
  const [history, tools] = await Promise.all([
    fetchHistory().catch(() => []),
    fetchTools().catch(() => []),
  ]);
  const nameOf = (id: string) => tools.find((t) => t.id === id)?.name ?? id;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">运行历史</h1>
        <p className="text-sm text-[color:var(--muted-foreground)] mt-1">
          最近 50 条调用记录（当前为内存存储，重启 API 会清空）。
        </p>
      </div>

      {history.length === 0 ? (
        <p className="text-sm text-[color:var(--muted-foreground)]">还没有任何历史记录。</p>
      ) : (
        <div className="space-y-3">
          {history.map((h) => (
            <Card key={h.id}>
              <CardHeader>
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{nameOf(h.toolId)}</span>
                  <span className="flex items-center gap-2 text-xs font-normal">
                    <Badge variant={h.status === 'success' ? 'secondary' : 'destructive'}>
                      {h.status}
                    </Badge>
                    <span className="text-[color:var(--muted-foreground)]">
                      {h.latencyMs} ms · {new Date(h.createdAt).toLocaleString()}
                    </span>
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-[color:var(--muted-foreground)] mb-1">输入</div>
                    <pre className="font-mono whitespace-pre-wrap bg-[color:var(--muted)] rounded p-2 max-h-40 overflow-auto">
                      {h.input}
                    </pre>
                  </div>
                  <div>
                    <div className="text-xs text-[color:var(--muted-foreground)] mb-1">输出</div>
                    <pre className="font-mono whitespace-pre-wrap bg-[color:var(--muted)] rounded p-2 max-h-40 overflow-auto">
                      {h.status === 'success' ? h.output : h.errorMessage}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
