// src/hooks/useSvgId.ts
import { useId } from 'react';

/**
 * Unique id for an SVG gradient. On web, ids are shared by the whole page, and a
 * url(#id) that resolves into a hidden screen paints nothing.
 */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
