import { interpolate } from '../../i18n/locale';
import type {
  Base64WorkbenchMessages,
  JwtWorkbenchMessages,
} from '../../i18n/workbenches/crypto/types';
import { Base64Error, type Base64ErrorCode } from '../../lib/base64';
import { JwtError, type JwtErrorCode } from '../../lib/jwt';

export interface StructuredJwtError {
  code?: JwtErrorCode;
  base64Code?: Base64ErrorCode;
  params?: Record<string, string | number>;
  detail?: string;
}

export function captureJwtError(err: unknown): StructuredJwtError {
  if (err instanceof JwtError) {
    return { code: err.code, params: err.params, detail: err.message };
  }
  if (err instanceof Base64Error) {
    return { base64Code: err.code, detail: err.message };
  }
  return { detail: err instanceof Error ? err.message : undefined };
}

export function resolveJwtErrorText(
  err: StructuredJwtError,
  jwtErrors: JwtWorkbenchMessages['errors'],
  base64Errors: Base64WorkbenchMessages['errors'],
): { localized?: string; rawDetail?: string } {
  if (err.code) {
    return { localized: interpolate(jwtErrors[err.code], err.params ?? {}) };
  }
  if (err.base64Code) {
    return { localized: base64Errors[err.base64Code] };
  }
  return { rawDetail: err.detail };
}
