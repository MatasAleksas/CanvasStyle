/** Every selector that depends on Canvas markup lives here, so a Canvas change is fixed in one file (NFR-MAINT-1). */
export const CANVAS_SELECTORS = {
  /** App shell that wraps Canvas pages; its presence identifies a page as Canvas. */
  app: '#application.ic-app',
  /** Right sidebar column. The to-do panel mounts here, because Canvas replaces all of `sidebarContent`. */
  sidebar: '#right-side-wrapper',
  /** Canvas's own sidebar content, inside `sidebar`. */
  sidebarContent: '#right-side',
  /** `<body>` of embedded, headerless, and external-tool pages, including New Quizzes. They get no panel. */
  noPanelBody:
    '.embedded, .no-headers, .ic-framed-lti-tool, .ic-full-screen-lti-tool, .native-new-quizzes',
} as const;
