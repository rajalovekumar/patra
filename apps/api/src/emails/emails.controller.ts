import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { composeEmailSchema } from '@mailsphere/shared';
import { EmailsService } from './emails.service';
import { ComposeService } from './compose.service';
import { SendService } from './send.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Messages')
@ApiTags('Compose')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class EmailsController {
  constructor(
    private readonly emailsService: EmailsService,
    private readonly composeService: ComposeService,
    private readonly sendService: SendService,
  ) {}

  @Get('messages/:id')
  @ApiOperation({ summary: 'Get email message by ID' })
  getMessage(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.emailsService.findOne(user.sub, id);
  }

  @Patch('messages/:id/read')
  @ApiOperation({ summary: 'Mark message as read' })
  markRead(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.emailsService.markAsRead(user.sub, id);
  }

  @Patch('messages/:id/unread')
  @ApiOperation({ summary: 'Mark message as unread' })
  markUnread(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.emailsService.markAsUnread(user.sub, id);
  }

  @Patch('messages/:id/star')
  @ApiOperation({ summary: 'Toggle star on message' })
  toggleStar(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.emailsService.toggleStar(user.sub, id);
  }

  @Post('messages/batch')
  @ApiOperation({ summary: 'Batch action on messages' })
  batchAction(
    @CurrentUser() user: JwtPayload,
    @Body() body: { messageIds: string[]; action: string; params?: Record<string, unknown> },
  ) {
    return this.emailsService.batchAction(user.sub, body.messageIds, body.action, body.params);
  }

  @Post('compose/draft')
  @ApiOperation({ summary: 'Save email draft' })
  saveDraft(
    @CurrentUser() user: JwtPayload,
    @Body() body: Record<string, unknown> & { messageId?: string },
  ) {
    const { messageId, ...rest } = body;
    const input = composeEmailSchema.parse(rest);
    return this.composeService.saveDraft(user.sub, input, messageId);
  }

  @Post('compose/send')
  @ApiOperation({ summary: 'Send email with undo window' })
  send(
    @CurrentUser() user: JwtPayload,
    @Body() body: Record<string, unknown> & { draftMessageId?: string },
  ) {
    const { draftMessageId, ...rest } = body;
    const input = composeEmailSchema.parse(rest);
    return this.sendService.send(user.sub, input, draftMessageId);
  }

  @Post('compose/undo')
  @ApiOperation({ summary: 'Undo send within 30 second window' })
  undoSend(@CurrentUser() user: JwtPayload, @Body() body: { undoToken: string }) {
    return this.sendService.undoSend(user.sub, body.undoToken);
  }

  @Post('attachments/upload')
  @ApiOperation({ summary: 'Upload attachment' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  uploadAttachment(
    @CurrentUser() user: JwtPayload,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.emailsService.uploadAttachment(user.sub, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
    });
  }
}
