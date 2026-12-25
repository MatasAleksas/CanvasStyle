/** Every selector that depends on Canvas markup lives here, so a Canvas change is fixed in one file (NFR-MAINT-1). */
export const CANVAS_SELECTORS = {
  /** App shell that wraps Canvas pages; its presence identifies a page as Canvas. */
  app: '#application.ic-app',
} as const;
