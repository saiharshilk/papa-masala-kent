export type SceneProps = {
  /** Called once the first frame is on screen, with the canvas (for poster capture). */
  onReady?: (canvas: HTMLCanvasElement) => void;
  frameloop?: 'always' | 'demand' | 'never';
  /** Dev-only poster capture mode. */
  capture?: boolean;
};
