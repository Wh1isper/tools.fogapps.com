export const MAX_INPUT_BYTES = 128 * 1024;
export const MAX_PIECES = 300;
export interface TokenPiece {
  id: number;
  text: string;
  fragment: boolean;
}
export interface EncodingResult {
  ids: number[];
  pieces: TokenPiece[];
}
export interface TokenizerResult {
  cl100k_base: EncodingResult;
  o200k_base: EncodingResult;
}
