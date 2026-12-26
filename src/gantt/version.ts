declare const __GANTTGL_VERSION__: string | undefined;

export const GANTTGL_VERSION: string =
  typeof __GANTTGL_VERSION__ !== 'undefined' ? __GANTTGL_VERSION__ : '1.0.0';
