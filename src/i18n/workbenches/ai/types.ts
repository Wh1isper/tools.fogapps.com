import type { MessagesErrorCode, Warning } from '../../../lib/messages';
import type { SchemaErrorCode } from '../../../lib/schema';

export interface SchemaWorkbenchMessages {
  title: string;
  subtitle: string;
  directionGroupLabel: string;
  swapOutput: string;
  inputLabel: string;
  outputLabel: string;
  errorTitle: string;
  errorHint: string;
  reviewNotesTitle: string;
  footerNote: string;
  warnings: {
    pydanticCoerce: string;
    pydanticRuntime: string;
    docstringWhitespace: string;
    optionalWithoutDefault: string;
    requiredDefault: string;
    unusedDefinition: string;
    ignoresExtra: string;
    unreferencedModel: string;
  };
  errors: Record<SchemaErrorCode, string>;
}

export interface RecordsWorkbenchMessages {
  importTitle: string;
  importFormatNote: string;
  pasteLabel: string;
  inspectButton: string;
  openFileButton: string;
  fileError: string;
  diagnosticsTitle: string;
  rawJsonSummary: string;
  showMore: string;
  searchLabel: string;
  filterLabel: string;
  statusLabel: string;
  allOption: string;
  errorsOption: string;
  diagnostics: {
    invalidJsonLine: string;
    duplicateToolId: string;
    unmatchedToolId: string;
    noSupportedTrace: string;
    missingCallId: string;
    missingResponseId: string;
    duplicateId: string;
    noSupportedMcp: string;
  };
  trace: {
    title: string;
    description: string;
    indentTree: string;
    countSummary: string;
    pairedWith: string;
    selectedRecord: string;
    toolCallLabel: string;
    argumentsLabel: string;
    toolResultLabel: string;
    contentLabel: string;
    kinds: {
      message: string;
      toolCall: string;
      toolResult: string;
      usage: string;
      span: string;
    };
  };
  mcp: {
    title: string;
    description: string;
    countSummary: string;
    idMissing: string;
    unnamedTool: string;
    unknownTool: string;
    descriptionLabel: string;
    inputSchemaLabel: string;
    argumentsLabel: string;
    noSchemaMatch: string;
    rpcErrorLabel: string;
    toolErrorResultLabel: string;
    resultLabel: string;
    statuses: {
      tool: string;
      pending: string;
      orphan: string;
      ambiguous: string;
      rpcError: string;
      toolError: string;
      result: string;
    };
  };
}

export interface TokenizerWorkbenchMessages {
  title: string;
  intro: string;
  inputLabel: string;
  placeholder: string;
  bytesLabel: string;
  limitError: string;
  loading: string;
  error: string;
  difference: string;
  diffHelp: string;
  tokensUnit: string;
  piecesTitle: string;
  hint: string;
  showingLimit: string;
  copyIds: string;
  empty: string;
  noWorker: string;
  timeout: string;
}

export interface MessagesWorkbenchMessages {
  title: string;
  subtitle: string;
  sourceFormatLabel: string;
  targetFormatLabel: string;
  targetModelLabel: string;
  targetModelPlaceholder: string;
  tokenCapLabel: string;
  swapDirection: string;
  errorPrefix: string;
  inputLabel: string;
  outputLabel: string;
  reviewTitle: string;
  localNote: string;
  invalidJson: string;
  conversionFailed: string;
  warnings: Record<Warning, string>;
  errors: Record<MessagesErrorCode, string>;
}

export interface AiWorkbenchMessages {
  schema: SchemaWorkbenchMessages;
  records: RecordsWorkbenchMessages;
  tokenizer: TokenizerWorkbenchMessages;
  messages: MessagesWorkbenchMessages;
}
