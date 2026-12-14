/** Desktop floating panel top = header bottom edge + gap (viewport px). */
export function panelTopBelowHeader(headerBottom: number, gap = 16): number {
  return headerBottom + gap;
}
