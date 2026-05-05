import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">设置</h1>
        <p className="text-sm text-[color:var(--muted-foreground)] mt-1">
          这里以后会放：模型 Key、默认模型、个人配额等。
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">即将推出</CardTitle>
          <CardDescription>第二阶段会接入：</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-[color:var(--muted-foreground)] space-y-1">
          <p>· OpenAI / 国内模型 / 本地模型 的 API Key 配置</p>
          <p>· 默认模型 / 温度 / 最大 token</p>
          <p>· 每日调用次数与 Token 上限</p>
          <p>· 账号与登录</p>
        </CardContent>
      </Card>
    </div>
  );
}
