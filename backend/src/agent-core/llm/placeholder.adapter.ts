import { Injectable, Logger } from '@nestjs/common';
import { LlmAdapter, LlmCompletionRequest } from './llm-adapter.interface';

/**
 * No API key is configured yet, so this adapter does not call any real model.
 * It returns a clearly-labelled placeholder response so the rest of the system
 * (tasks, memory, reports) can be built and tested end-to-end. Swap this out
 * for a real provider adapter (e.g. Anthropic) once ANTHROPIC_API_KEY is set -
 * the Agent Core Engine and every agent are already written against the
 * `LlmAdapter` interface, so nothing else needs to change.
 */
@Injectable()
export class PlaceholderLlmAdapter implements LlmAdapter {
  private readonly logger = new Logger('PlaceholderLlmAdapter');

  async complete(request: LlmCompletionRequest): Promise<string> {
    this.logger.warn(
      'No LLM provider configured (LLM_PROVIDER=placeholder). Returning a stub response.',
    );

    const lastUserMessage = [...request.messages].reverse().find((m) => m.role === 'user');

    return [
      '[placeholder-llm] No LLM API key configured yet.',
      `System role: ${request.systemPrompt.slice(0, 120)}...`,
      `Task received: ${lastUserMessage?.content ?? '(none)'}`,
      'Set ANTHROPIC_API_KEY and implement a real LlmAdapter to enable reasoning.',
    ].join('\n');
  }
}
