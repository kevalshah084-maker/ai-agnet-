import { Module } from '@nestjs/common';
import { LLM_ADAPTER } from './llm-adapter.interface';
import { PlaceholderLlmAdapter } from './placeholder.adapter';

/**
 * Central place to decide which LlmAdapter implementation is active.
 * Today only the placeholder adapter exists; a real provider adapter can be
 * added and selected here based on `LLM_PROVIDER` without touching agent code.
 */
@Module({
  providers: [
    PlaceholderLlmAdapter,
    { provide: LLM_ADAPTER, useExisting: PlaceholderLlmAdapter },
  ],
  exports: [LLM_ADAPTER],
})
export class LlmModule {}
