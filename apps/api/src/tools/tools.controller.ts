import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ToolsService } from './tools.service';
import { RunToolDto } from './dto/run-tool.dto';

@Controller('tools')
export class ToolsController {
  constructor(private readonly tools: ToolsService) {}

  @Get()
  list() {
    return { items: this.tools.list() };
  }

  @Post(':id/run')
  run(@Param('id') id: string, @Body() body: RunToolDto) {
    return this.tools.run(id, body.input, body.params);
  }

  @Get('history/recent')
  history(@Query('limit') limit?: string) {
    return { items: this.tools.recentHistory(limit ? Number(limit) : 50) };
  }
}
