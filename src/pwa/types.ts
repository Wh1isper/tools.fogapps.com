export type OfflineAssetKind = 'html' | 'asset' | 'static';

export interface OfflineAssetEntry {
  url: string;
  bytes: number;
  kind: OfflineAssetKind;
}

export interface SwConfig {
  version: string;
  cachePrefix: string;
  /** Single neutral version-stamped HTML shell cached for all canonical navigations. */
  shellUrl: string;
  entryAssets: readonly string[];
  routes: readonly string[];
  assets: readonly OfflineAssetEntry[];
}

export interface OfflineAuditResult {
  version: string;
  ready: boolean;
  cachedFiles: number;
  totalFiles: number;
  cachedBytes: number;
  totalBytes: number;
  missingCount: number;
}

export type SwToClientMessage =
  | {
      type: 'OFFLINE_PROGRESS';
      version: string;
      completedFiles: number;
      totalFiles: number;
      completedBytes: number;
      totalBytes: number;
    }
  | {
      type: 'OFFLINE_READY';
      version: string;
      totalFiles: number;
      totalBytes: number;
    }
  | {
      type: 'OFFLINE_ERROR';
      version: string;
      reason: 'version-mismatch' | 'network';
      message: string;
      completedFiles: number;
      totalFiles: number;
      completedBytes: number;
      totalBytes: number;
    }
  | ({
      type: 'OFFLINE_STATUS';
    } & OfflineAuditResult);

export type ClientToSwMessage =
  | { type: 'GET_OFFLINE_STATUS' }
  | { type: 'REPAIR_OFFLINE_CACHE' };
