import { notFound } from 'next/navigation';
import { fetchTools } from '@/lib/api';
import { ToolRunner } from './tool-runner';

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tools = await fetchTools().catch(() => []);
  const tool = tools.find((t) => t.id === id);
  if (!tool) notFound();
  return <ToolRunner tool={tool} />;
}
