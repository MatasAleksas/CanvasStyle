import type { ColorToken } from './records';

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

/** A theme token, or the readable text color on top of one. */
export type ThemeColor = ColorToken | 'onPrimary' | 'onSecondary' | 'onAccent';

/** Canvas's own brand variables, and the theme color each one takes. */
export const BRAND_VARIABLES = {
  '--ic-brand-primary': 'primary',
  '--ic-brand-font-color-dark': 'text',
  // Canvas uses these two shades of its text color for secondary text.
  '--ic-brand-font-color-dark-lightened-15': 'textMuted',
  '--ic-brand-font-color-dark-lightened-28': 'textMuted',
  '--ic-link-color': 'accent',
  '--ic-brand-button--primary-bgd': 'primary',
  '--ic-brand-button--primary-text': 'onPrimary',
  '--ic-brand-button--secondary-bgd': 'secondary',
  '--ic-brand-button--secondary-text': 'onSecondary',
  '--ic-brand-global-nav-bgd': 'primary',
  '--ic-brand-global-nav-logo-bgd': 'primary',
  '--ic-brand-global-nav-ic-icon-svg-fill': 'onPrimary',
  '--ic-brand-global-nav-ic-icon-svg-fill--active': 'accent',
  '--ic-brand-global-nav-menu-item__text-color': 'onPrimary',
  '--ic-brand-global-nav-menu-item__text-color--active': 'accent',
  '--ic-brand-global-nav-avatar-border': 'onPrimary',
  '--ic-brand-global-nav-menu-item__badge-bgd': 'secondary',
  '--ic-brand-global-nav-menu-item__badge-bgd--active': 'secondary',
  '--ic-brand-global-nav-menu-item__badge-text': 'onSecondary',
  '--ic-brand-global-nav-menu-item__badge-text--active': 'onSecondary',
} as const satisfies Record<string, ThemeColor>;

/**
 * Shades that Canvas computes on its server, so overriding the base variable does not change them.
 * Each is `<variable>-darkened-<percent>` or `<variable>-lightened-<percent>`.
 */
export const BRAND_SHADES: readonly (readonly [
  variable: keyof typeof BRAND_VARIABLES,
  toward: 'black' | 'white',
  percent: number,
])[] = [
  ['--ic-brand-primary', 'black', 5],
  ['--ic-brand-primary', 'black', 10],
  ['--ic-brand-primary', 'black', 15],
  ['--ic-brand-primary', 'white', 5],
  ['--ic-brand-primary', 'white', 10],
  ['--ic-brand-primary', 'white', 15],
  ['--ic-brand-button--primary-bgd', 'black', 5],
  ['--ic-brand-button--primary-bgd', 'black', 15],
  ['--ic-brand-button--secondary-bgd', 'black', 5],
  ['--ic-brand-button--secondary-bgd', 'black', 15],
  ['--ic-link-color', 'black', 10],
  ['--ic-link-color', 'white', 10],
];

const TEXT_FIELD =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"], [type="button"], [type="submit"], [type="reset"])';

/** What each theme color paints where Canvas hard-codes the color instead of using a brand variable. */
export const THEME_SELECTORS = {
  /** Canvas also sets this background inline, which only `!important` can override. */
  pageBackground: ['body'],
  background: [
    '.ic-Dashboard-header__layout',
    '#breadcrumbs',
    '.item-group',
    '.item-group-condensed .ig-header',
    '.ic-Form-actions',
    '.form-actions',
    '.form-dialog .form-controls',
    '.sticky-footer',
    '.ReactModal__Footer',
    '.ui-dialog .ui-dialog-buttonpane',
  ],
  surface: [
    '.ic-app-header__menu-list-item--active .ic-app-header__menu-list-link',
    '.ic-DashboardCard',
    '.ic-DashboardCard__header_content',
    '.item-group-container',
    '.ig-list .ig-row',
    '.header-bar',
    '.course-list-table-row:hover',
    '.dropdown-menu',
    '.ui-menu',
    '.ui-dialog',
    '.ui-dialog .ui-dialog-titlebar',
    '.ReactModal__Header',
    '.ReactModal__Body',
    TEXT_FIELD,
    'textarea',
    'select',
  ],
  text: [
    'body',
    '.ig-header .name',
    '.ig-list .ig-row a.ig-title',
    '.ig-text',
    // Hovered items sit on the primary color, so they keep Canvas's own text color.
    '.dropdown-menu li > a:not(:hover, :focus)',
    '.ui-dialog',
    '.ui-dialog .ui-dialog-title',
    'legend',
    TEXT_FIELD,
    'textarea',
    'select',
  ],
  /** Canvas sets the course color inline on the span; the title itself colors the ellipsis. */
  cardTitle: ['.ic-DashboardCard__header-title', '.ic-DashboardCard__header-title span'],
  textMuted: [
    '#DashboardOptionsMenu_Container svg',
    '.ig-list .ig-row',
    '.ic-DashboardCard__header-subtitle',
    '.ic-DashboardCard__header-term',
    '.ic-DashboardCard__action',
    '.ic-app-footer__links a',
    '.hint-text',
    '.help-inline',
  ],
  border: [
    'hr',
    '.ic-Dashboard-header__layout',
    'legend',
    '.ic-app-nav-toggle-and-crumbs',
    '.ic-app-footer',
    '#right-side h2',
    '.item-group',
    '.item-group-condensed .ig-header',
    '.ig-list .ig-row',
    '.ic-Form-actions',
    '.dropdown-menu',
    '.ui-dialog .ui-dialog-titlebar',
    '.ui-dialog .ui-dialog-buttonpane',
    '.ReactModal__Header',
    '.ReactModal__Footer',
  ],
  /** Unread counts on course cards, which Canvas always makes white on the primary color. */
  onPrimary: ['.ic-DashboardCard__action-badge'],
  /** Tooltips of the collapsed global nav, which Canvas fills with the active icon color. */
  onAccent: ['body:not(.primary-nav-expanded) .ic-app-header__menu-list-link .menu-item__text'],
} as const satisfies Record<string, readonly string[]>;
