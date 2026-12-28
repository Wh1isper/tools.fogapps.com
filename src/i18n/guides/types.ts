import type { GuideToolId } from '../../tools/guides';

export interface GuideCopy {
  title: string;
  task: string;
  scope: string;
}

export interface GuideMessages {
  workflowTitle: string;
  referenceTitle: string;
  sampleInput: string;
  visibleOutput: string;
  scopeTitle: string;
  nextTools: string;
  local: string;
  offline: string;
  countTokens: string;
  countSizeLimit: string;
  inspectTokens: string;
  tools: Record<GuideToolId, GuideCopy>;
}
