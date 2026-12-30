import { describe, expect, it } from 'vitest';
import { panelPageFor } from './panel-page';

describe('panelPageFor', () => {
  it.each(['/', '/dashboard', '/dashboard/'])('treats %s as the dashboard', (path) => {
    expect(panelPageFor(path)).toEqual({ kind: 'dashboard' });
  });

  it.each([
    ['/courses/12', '12'],
    ['/courses/12/', '12'],
    ['/courses/12/assignments/34', '12'],
    ['/courses/12/quizzes/34', '12'],
    ['/courses/1234~567/modules', '1234~567'],
  ])('treats %s as a page of course %s', (path, courseId) => {
    expect(panelPageFor(path)).toEqual({ kind: 'course', courseId });
  });

  it.each([
    '/courses',
    '/courses/',
    '/courses/new',
    '/courses/12abc',
    '/dashboard-sidebar',
    '/calendar',
    '/groups/12',
    '/users/1/courses/12',
  ])('gives %s no panel', (path) => {
    expect(panelPageFor(path)).toBeNull();
  });

  it.each(['/courses/12/quizzes/34/take', '/courses/12/quizzes/34/take/questions/5'])(
    'leaves the quiz sidebar alone on %s',
    (path) => {
      expect(panelPageFor(path)).toBeNull();
    },
  );
});
