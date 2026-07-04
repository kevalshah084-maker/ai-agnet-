export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmCompletionRequest {
  systemPrompt: string;
  messages: LlmMessage[];
}

/**
 * Every LLM provider (Anthropic, OpenAI, local model, ...) implements this
 * interface. The Agent Core Engine only ever talks to `LlmAdapter`, so swapping
 * providers is a one-file change in `llm.module.ts` - no agent code changes.
 */
export interface LlmAdapter {
  complete(request: LlmCompletionRequest): Promise<string>;
}

export const LLM_ADAPTER = Symbol('LLM_ADAPTER');
