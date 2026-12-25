import { CANVAS_SELECTORS } from './canvas-selectors';

/** Whether the page is Canvas. Needs a parsed DOM: at `document_start` the marker does not exist yet. */
export function isCanvasPage(root: Pick<ParentNode, 'querySelector'>): boolean {
  return root.querySelector(CANVAS_SELECTORS.app) !== null;
}
