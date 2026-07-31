import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { aiGenerateSchema } from '@mailsphere/shared';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('AI')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate')
  @ApiOperation({ summary: 'Generate AI content for email features' })
  generate(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    const input = aiGenerateSchema.parse(body);
    return this.aiService.generate(user.sub, input);
  }

  @Post('summarize/:threadId')
  @ApiOperation({ summary: 'Summarize email thread with AI' })
  summarize(@CurrentUser() user: JwtPayload, @Param('threadId') threadId: string) {
    return this.aiService.summarizeThread(user.sub, threadId);
  }
}
