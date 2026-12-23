import type { DataErrorCode } from '../../../lib/data';
import type { PromptDiffErrorCode } from '../../../lib/prompt-diff';

export interface CommonMessages {
  copy: string;
  copied: string;
  copyItem: string;
  sample: string;
  loadSample: string;
  clear: string;
  swap: string;
  comboboxToggle: string;
  comboboxEmpty: string;
}

export interface DataWorkbenchMessages {
  title: string;
  subtitle: string;
  limitsSummary: string;
  limitsBody: string;
  convertButton: string;
  minifyButton: string;
  compareButton: string;
  errorPrefix: string;
  sourceLabel: string;
  sourceFormatLabel: string;
  destinationLabel: string;
  destinationShort: string;
  destinationFormatLabel: string;
  valuesMatch: string;
  valueDiffOne: string;
  valueDiffMany: string;
  keyOrderDiffCount: string;
  showMore: string;
  missingValue: string;
  diffKinds: {
    added: string;
    removed: string;
    changed: string;
    keyOrder: string;
  };
  errors: Record<Exclude<DataErrorCode, 'externalParser'>, string>;
}

export interface TimeWorkbenchMessages {
  title: string;
  subtitle: string;
  converterTitle: string;
  zoneLabel: string;
  zoneToggle: string;
  zoneEmpty: string;
  inputTypeLabel: string;
  inputTypes: {
    seconds: string;
    milliseconds: string;
    iso: string;
    local: string;
  };
  valueLabel: string;
  nowButton: string;
  dstExampleButton: string;
  invalidError: string;
  dstGapWarning: string;
  dstAmbiguousWarning: string;
  optionNumber: string;
  resultTitle: string;
  fields: {
    isoUtc: string;
    seconds: string;
    milliseconds: string;
    selectedZone: string;
  };
  cronTitle: string;
  cronHelp1: string;
  cronHelp2: string;
  cronLabel: string;
  nextFiveButton: string;
  cronError: string;
  nextOccurrencesTitle: string;
}

export interface IdsWorkbenchMessages {
  title: string;
  subtitle: string;
  generateTitle: string;
  formatLabel: string;
  countLabel: string;
  formatHint: string;
  generateButton: string;
  copyBatchButton: string;
  inspectGeneratedButton: string;
  generateError: string;
  generatedLabel: string;
  generatedPlaceholder: string;
  inspectTitle: string;
  inspectHint: string;
  identifiersLabel: string;
  possibleNanoid: string;
  unknownFormat: string;
  embeddedTimestamp: string;
}

export interface SseWorkbenchMessages {
  title: string;
  subtitle: string;
  inputLabel: string;
  importFile: string;
  fileError: string;
  auxiliarySummary: string;
  trailingNotice: string;
  timelineTitle: string;
  play: string;
  pause: string;
  replay: string;
  step: string;
  reset: string;
  inspectAll: string;
  replayPosition: string;
  emptyHint: string;
  deltasTitle: string;
  deltasHint: string;
  showingLast: string;
  dataSummary: string;
  parsedJsonSummary: string;
  rawBlockSummary: string;
}

export interface PromptDiffWorkbenchMessages {
  title: string;
  subtitle: string;
  originalLabel: string;
  revisedLabel: string;
  compareByLabel: string;
  modeLine: string;
  modeWord: string;
  ignoreLineEdge: string;
  ignoreWhitespace: string;
  compareButton: string;
  errorMessage: string;
  resultTitle: string;
  emptyHint: string;
  unitLines: string;
  unitWords: string;
  outputAriaLabel: string;
  addedTitle: string;
  removedTitle: string;
  errors: Record<PromptDiffErrorCode, string>;
}

export interface CoreWorkbenchMessages {
  common: CommonMessages;
  data: DataWorkbenchMessages;
  time: TimeWorkbenchMessages;
  ids: IdsWorkbenchMessages;
  sse: SseWorkbenchMessages;
  promptDiff: PromptDiffWorkbenchMessages;
}
