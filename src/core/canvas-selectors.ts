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

/** A theme token, the readable text color on top of one, or the text color on fills that stay light. */
export type ThemeColor = ColorToken | 'onPrimary' | 'onSecondary' | 'onAccent' | 'onLightFill';

/** Canvas's own brand variables, and the theme color each one takes. */
export const BRAND_VARIABLES = {
  '--ic-brand-primary': 'primary',
  '--ic-brand-font-color-dark': 'text',
  // Canvas uses these two shades of its text color for secondary text.
  '--ic-brand-font-color-dark-lightened-15': 'textMuted',
  '--ic-brand-font-color-dark-lightened-28': 'textMuted',
  '--ic-link-color': 'accent',
  // Not a shade: 10% darker drops below 4.5:1 on dark surfaces.
  '--ic-link-color-darkened-10': 'accent',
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
  ['--ic-link-color', 'white', 10],
];

const TEXT_FIELD =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"], [type="button"], [type="submit"], [type="reset"])';

/**
 * Icons of InstUI buttons that have no fill of their own. Canvas gives the button a light fill while
 * it is hovered or open, so the icon keeps its dark color then. Use it only inside wrappers known to
 * hold unfilled buttons: nothing in the markup tells a filled one apart.
 */
const UNFILLED_BUTTON_ICON =
  '[class$="-baseButton__iconOnly"] [class$="-svgIcon"]:not([class$="-baseButton"]:is(:hover, [aria-expanded="true"]) *)';

/**
 * What each theme color paints where Canvas hard-codes the color instead of using a brand variable.
 *
 * InstUI, Canvas's React library, names classes `css-<hash>-<component>`. Only the suffix is stable, so
 * match `[class$="-<component>"]` and never the hash. InstUI menu and option lists keep Canvas's
 * colors: the keyboard highlight is only a fill, with nothing in the markup to exclude it by.
 */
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
    '[class$="-textInput__facade"]',
    '[class$="-tray"]',
    // A transition class can follow the suffix while the tray opens.
    '[class*="-tray "]',
    '[class$="-view-table"]',
    '[class$="-head"]',
    '[class$="-view-body"]',
    '[class$="-view-row"]',
    '[class$="-view-cell"]',
    '[class$="-colHeader"]',
    '[class$="-view-rowHeader"]',
    '[class$="-view-alert"]',
    '#syllabus tr.date_passed > *',
    '.ui-tabs-minimal .ui-tabs-panel',
    '.ui-tabs-minimal .ui-tabs-nav li.ui-state-active',
    '#module_sequence_footer_container > *',
    '.module-sequence-footer-content',
    '.discussions-v2__wrapper > * > *',
    '.ic-discussion-row',
    '.discussions-v2__container-image',
    '.fc-body',
    '#minical',
    '#calendar-list-holder',
    '[data-testid="tool-bar"]',
    '#access_tokens td',
    '.ic-Table--hover-row tbody tr:nth-child(odd)',
    '.ic-Table--hover-row tbody tr:hover',
    '.ic-Table--striped tbody tr:nth-child(odd)',
    'td.fc-today',
    '.event-details',
    '.ui-dialog .ui-tabs-panel',
    '.ui-dialog .ui-tabs-nav li.ui-state-active',
    '.user_content pre',
    '[class$="-contextView__content"]',
    '[class$="-modal"]',
    '[class$="-modalHeader"]',
    '[class$="-modalBody"]',
    '[class$="-modalFooter"]',
  ],
  /** Fills that Canvas sets inline, which only `!important` can override. */
  surfaceForced: ['#assignments-student-footer', '[data-testid="attempt-tab"] > div'],
  text: [
    'body',
    '#section-tabs a.active',
    '.ig-header .name',
    '.ig-list .ig-row a.ig-title',
    '.ig-text',
    // Hovered items sit on the primary color, so they keep Canvas's own text color.
    '.dropdown-menu li > a:not(:hover, :focus)',
    '.ui-dialog',
    '.ui-dialog .ui-dialog-title',
    '.ui-dialog .ui-tabs-nav li.ui-state-active a',
    'legend',
    TEXT_FIELD,
    'textarea',
    'select',
    // Links, button labels, and menu items keep their own colors.
    '[class$="-text"]:not(a *, [class$="-view-link"] *, [class$="-baseButton__content"] *, [class$="-menuItem"] *, [class$="-optionItem"] *)',
    '[class$="-formFieldLayout__label"]',
    '[class$="-radioInput__label"]',
    '[class$="-toggleFacade__label"]',
    '[class$="-checkboxFacade__label"]',
    '[class$="-toggleDetails__summaryText"]',
    '[class$="-view-cell"]',
    '[class$="-colHeader"]',
    '[class$="-colHeader__buttonContent"]',
    '[class$="-view-rowHeader"]',
    '[class$="-view-alert"]',
    '[class$="-select__icon"] [class$="-svgIcon"]',
    '[class$="-toggleDetails__icon"] [class$="-svgIcon"]',
    '[class$="-textInput__layout"] > [class$="-svgIcon"]',
    '[class$="-colHeader__sortedIconColor"]',
    `[class$="-closeButton"] ${UNFILLED_BUTTON_ICON}`,
    `[class$="-view-cell"] ${UNFILLED_BUTTON_ICON}`,
    `[class$="-tray__content"] ${UNFILLED_BUTTON_ICON}`,
    `.discussion-post-subscribe ${UNFILLED_BUTTON_ICON}`,
    `.discussion-post-manage-discussion ${UNFILLED_BUTTON_ICON}`,
    `#edit_event ${UNFILLED_BUTTON_ICON}`,
    `.subscribe-button ${UNFILLED_BUTTON_ICON}`,
    `[data-testid="conversationListItem-Item"] ${UNFILLED_BUTTON_ICON}`,
    '[class$="-contextView__content"]',
    '[class$="-modal"]',
    '[class$="-modalHeader"]',
    '[class$="-modalBody"]',
    '.user_content',
    '.user_content pre',
    '.element_toggler',
    '.ui-tabs-minimal .ui-tabs-nav li.ui-state-active a',
    '.show-content .page-title',
    '.discussions-v2__wrapper',
    '#minical h2',
  ],
  /** Icons that Canvas draws with a fixed `stroke`, which `color` does not reach. */
  iconStroke: ['[class$="-textInput__afterElement"] .lucide'],
  /** Links that Canvas gives a fixed color instead of the link variable. */
  accent: [
    '#breadcrumbs a',
    '[class$="-view-link"]',
    '[class$="-view--block-link"]',
    // A link styled as a button keeps its button label color.
    'a [class$="-text"]:not([class$="-baseButton__content"] *)',
    '[class$="-view-link"] [class$="-text"]',
    // File and folder icons.
    '[class$="-view-cell"] a [class$="-svgIcon"]:not([class$="-baseButton__content"] *)',
  ],
  /** Canvas sets the course color inline on the span; the title itself colors the ellipsis. */
  cardTitle: ['.ic-DashboardCard__header-title', '.ic-DashboardCard__header-title span'],
  textMuted: [
    '[class$="-breadcrumb__separator"]',
    '[class$="-colHeader__unSortedIconColor"]',
    '.event-details-timestring',
    'input::placeholder',
    'textarea::placeholder',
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
    '.ic-Table td',
    '.ic-Table th',
  ],
  /** Text that Canvas always makes white on the primary color. */
  onPrimary: [
    '.ic-DashboardCard__action-badge',
    'a:not(.active) > .nav-badge',
    '#minical .fc-today .day-number-text',
  ],
  /** Text on fills that Canvas keeps light in every theme. */
  onLightFill: ['.comment_count', 'a.active > .nav-badge'],
  /** Tooltips of the collapsed global nav, which Canvas fills with the active icon color, and the skip link. */
  onAccent: [
    'body:not(.primary-nav-expanded) .ic-app-header__menu-list-link .menu-item__text',
    '#skip_navigation_link',
  ],
} as const satisfies Record<string, readonly string[]>;

/** Dark icon images on themed surfaces. Only a filter can recolor them. */
export const DARK_ICON_IMAGES: readonly string[] = ['.ui-dialog-titlebar-close .ui-icon'];
