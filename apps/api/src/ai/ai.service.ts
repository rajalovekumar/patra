import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@mailsphere/database';
import { aiGenerateSchema } from '@mailsphere/shared';
import type { AiGenerateInput } from '@mailsphere/shared';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AiProvider, AiFeature } from '@prisma/client';

export interface AiResult {
  content: string;
  provider: string;
  model: string;
  tokensUsed: number;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly config: ConfigService) {}

  async generate(userId: string, input: AiGenerateInput): Promise<AiResult> {
    const parsed = aiGenerateSchema.parse(input);
    const provider = parsed.options?.provider || this.mapDefaultProvider();
    const context = await this.buildContext(userId, parsed);
    const prompt = this.buildPrompt(parsed.feature, context, parsed.prompt, parsed.options);

    const start = Date.now();
    let result: AiResult;

    switch (provider) {
      case 'OPENAI':
        result = await this.callOpenAI(prompt, parsed.feature);
        break;
      case 'ANTHROPIC':
        result = await this.callAnthropic(prompt, parsed.feature);
        break;
      case 'GOOGLE_GEMINI':
        result = await this.callGemini(prompt, parsed.feature);
        break;
      default:
        throw new BadRequestException(`Unknown AI provider: ${provider}`);
    }

    const latencyMs = Date.now() - start;
    await this.logUsage(userId, provider as AiProvider, parsed.feature as AiFeature, result, latencyMs);
    return result;
  }

  async summarizeThread(userId: string, threadId: string): Promise<string> {
    const thread = await prisma.emailThread.findFirst({
      where: { id: threadId, emailAccount: { userId } },
      include: {
        messages: {
          where: { isDeleted: false },
          orderBy: { createdAt: 'asc' },
          take: 10,
          select: { fromAddress: true, subject: true, bodyText: true, snippet: true },
        },
      },
    });
    if (!thread) throw new BadRequestException('Thread not found');

    const content = thread.messages
      .map((m) => `From: ${m.fromAddress}\n${m.bodyText || m.snippet || ''}`)
      .join('\n---\n');

    const result = await this.generate(userId, {
      feature: 'SUMMARY',
      threadId,
      prompt: `Summarize this email thread:\n\n${content}`,
    });

    await prisma.emailThread.update({
      where: { id: threadId },
      data: { aiSummary: result.content },
    });

    return result.content;
  }

  private mapDefaultProvider(): 'OPENAI' | 'ANTHROPIC' | 'GOOGLE_GEMINI' {
    const defaultProvider = this.config.get<string>('ai.defaultProvider') || 'openai';
    const map: Record<string, 'OPENAI' | 'ANTHROPIC' | 'GOOGLE_GEMINI'> = {
      openai: 'OPENAI',
      anthropic: 'ANTHROPIC',
      gemini: 'GOOGLE_GEMINI',
      google_gemini: 'GOOGLE_GEMINI',
    };
    return map[defaultProvider.toLowerCase()] || 'OPENAI';
  }

  private async callOpenAI(prompt: string, feature: string): Promise<AiResult> {
    const apiKey = this.config.get<string>('ai.openaiApiKey');
    if (!apiKey) {
      throw new BadRequestException('OpenAI API key is not configured. Set OPENAI_API_KEY environment variable.');
    }

    const client = new OpenAI({ apiKey });
    const model = 'gpt-4o-mini';
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: this.getSystemPrompt(feature) },
        { role: 'user', content: prompt },
      ],
      max_tokens: 2000,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      provider: 'OPENAI',
      model,
      tokensUsed: response.usage?.total_tokens || 0,
    };
  }

  private async callAnthropic(prompt: string, feature: string): Promise<AiResult> {
    const apiKey = this.config.get<string>('ai.anthropicApiKey');
    if (!apiKey) {
      throw new BadRequestException('Anthropic API key is not configured. Set ANTHROPIC_API_KEY environment variable.');
    }

    const client = new Anthropic({ apiKey });
    const model = 'claude-3-5-haiku-20241022';
    const response = await client.messages.create({
      model,
      max_tokens: 2000,
      system: this.getSystemPrompt(feature),
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    return {
      content: textBlock?.type === 'text' ? textBlock.text : '',
      provider: 'ANTHROPIC',
      model,
      tokensUsed: (response.usage?.input_tokens || 0) + (response.usage?.output_tokens || 0),
    };
  }

  private async callGemini(prompt: string, feature: string): Promise<AiResult> {
    const apiKey = this.config.get<string>('ai.geminiApiKey');
    if (!apiKey) {
      throw new BadRequestException('Google Gemini API key is not configured. Set GOOGLE_GEMINI_API_KEY environment variable.');
    }

    const client = new GoogleGenerativeAI(apiKey);
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const response = await model.generateContent([
      { text: this.getSystemPrompt(feature) },
      { text: prompt },
    ]);

    return {
      content: response.response.text(),
      provider: 'GOOGLE_GEMINI',
      model: 'gemini-1.5-flash',
      tokensUsed: response.response.usageMetadata?.totalTokenCount || 0,
    };
  }

  private getSystemPrompt(feature: string): string {
    const prompts: Record<string, string> = {
      REPLY: 'You are an email assistant. Generate a professional email reply.',
      SUMMARY: 'You are an email assistant. Provide concise summaries of email threads.',
      REWRITE: 'You are an email assistant. Rewrite the given text to improve clarity and tone.',
      TRANSLATE: 'You are a translator. Translate the given email content accurately.',
      TONE: 'You are an email assistant. Adjust the tone of the given text as requested.',
      GRAMMAR: 'You are a grammar assistant. Fix grammar and spelling errors.',
      DRAFT_GENERATOR: 'You are an email assistant. Generate a complete email draft.',
      SEARCH_ASSISTANT: 'You are a search assistant. Help interpret and refine email search queries.',
    };
    return prompts[feature] || 'You are MailSphere AI, an intelligent email assistant.';
  }

  private buildPrompt(
    feature: string,
    context: string,
    userPrompt?: string,
    options?: { tone?: string; language?: string },
  ): string {
    let prompt = userPrompt || `Perform the ${feature} task.`;
    if (context) prompt += `\n\nContext:\n${context}`;
    if (options?.tone) prompt += `\n\nDesired tone: ${options.tone}`;
    if (options?.language) prompt += `\n\nTarget language: ${options.language}`;
    return prompt;
  }

  private async buildContext(userId: string, input: AiGenerateInput): Promise<string> {
    if (input.messageId) {
      const message = await prisma.emailMessage.findFirst({
        where: { id: input.messageId, thread: { emailAccount: { userId } } },
      });
      if (message) {
        return `Subject: ${message.subject}\nFrom: ${message.fromAddress}\n\n${message.bodyText || message.snippet || ''}`;
      }
    }
    if (input.threadId) {
      const thread = await prisma.emailThread.findFirst({
        where: { id: input.threadId, emailAccount: { userId } },
        include: { messages: { take: 5, orderBy: { createdAt: 'desc' } } },
      });
      if (thread) {
        return thread.messages
          .map((m) => `Subject: ${m.subject}\n${m.bodyText || m.snippet || ''}`)
          .join('\n---\n');
      }
    }
    return '';
  }

  private async logUsage(
    userId: string,
    provider: AiProvider,
    feature: AiFeature,
    result: AiResult,
    latencyMs: number,
  ) {
    await prisma.aiUsageLog.create({
      data: {
        userId,
        provider,
        feature,
        model: result.model,
        totalTokens: result.tokensUsed,
        inputTokens: Math.floor(result.tokensUsed * 0.7),
        outputTokens: Math.floor(result.tokensUsed * 0.3),
        latencyMs,
      },
    });
  }
}
