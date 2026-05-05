import { Module } from '@nestjs/common';
import { ToolsController } from './tools.controller';
import { ToolsService } from './tools.service';
import { ToolRegistry } from './tool.registry';

@Module({
  controllers: [ToolsController],
  providers: [ToolsService, ToolRegistry],
})
export class ToolsModule {}
