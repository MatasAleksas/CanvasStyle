/** A page that gets the to-do panel. `courseId` stays a string: Canvas trust IDs look like `1234~567`. */
export type PanelPage = { kind: 'dashboard' } | { kind: 'course'; courseId: string };

const DASHBOARD_PATH = /^\/(?:dashboard\/?)?$/;
const COURSE_PATH = /^\/courses\/(\d+(?:~\d+)?)(?:\/|$)/;
const QUIZ_TAKING_PATH = /^\/courses\/[^/]+\/quizzes\/[^/]+\/take(?:\/|$)/;

/**
 * Which panel a Canvas URL path gets, or `null` for none.
 * Quiz-taking pages get none: their sidebar holds the timer and question list.
 */
export function panelPageFor(pathname: string): PanelPage | null {
  if (DASHBOARD_PATH.test(pathname)) return { kind: 'dashboard' };
  if (QUIZ_TAKING_PATH.test(pathname)) return null;

  const courseId = COURSE_PATH.exec(pathname)?.[1];
  return courseId === undefined ? null : { kind: 'course', courseId };
}
