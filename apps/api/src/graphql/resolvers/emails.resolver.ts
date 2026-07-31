import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../guards/gql-auth.guard';
import { SendService } from '../../emails/send.service';
import { ComposeService } from '../../emails/compose.service';
import { AiService } from '../../ai/ai.service';
import {
  SendEmailResultType,
  ComposeEmailInputType,
  AiGenerateInputType,
  AiResponseType,
} from '../types/graphql.types';

interface GqlContext {
  req: { user?: { sub: string } };
}

@Resolver()
export class EmailsResolver {
  constructor(
    private readonly sendService: SendService,
    private readonly composeService: ComposeService,
  ) {}

  @Mutation(() => SendEmailResultType)
  @UseGuards(GqlAuthGuard)
  async sendEmail(
    @Context() ctx: GqlContext,
    @Args('input') input: ComposeEmailInputType,
  ): Promise<SendEmailResultType> {
    return this.sendService.send(ctx.req.user!.sub, {
      to: input.to,
      cc: input.cc,
      bcc: input.bcc,
      subject: input.subject,
      bodyHtml: input.bodyHtml,
      priority: input.priority,
    });
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async undoSend(
    @Context() ctx: GqlContext,
    @Args('undoToken') undoToken: string,
  ): Promise<boolean> {
    const result = await this.sendService.undoSend(ctx.req.user!.sub, undoToken);
    return result.success;
  }
}

@Resolver()
export class AiResolver {
  constructor(private readonly aiService: AiService) {}

  @Mutation(() => AiResponseType)
  @UseGuards(GqlAuthGuard)
  async aiGenerate(
    @Context() ctx: GqlContext,
    @Args('input') input: AiGenerateInputType,
  ): Promise<AiResponseType> {
    return this.aiService.generate(ctx.req.user!.sub, {
      feature: input.feature,
      messageId: input.messageId,
      threadId: input.threadId,
      prompt: input.prompt,
      options: input.provider ? { provider: input.provider as 'OPENAI' | 'ANTHROPIC' | 'GOOGLE_GEMINI' } : undefined,
    });
  }

  @Mutation(() => String)
  @UseGuards(GqlAuthGuard)
  async aiSummarizeThread(
    @Context() ctx: GqlContext,
    @Args('threadId') threadId: string,
  ): Promise<string> {
    return this.aiService.summarizeThread(ctx.req.user!.sub, threadId);
  }
}
