import { buildGanttQuads, type GanttQuad, type GanttRenderState } from './quadBuilder';

export type { GanttQuad, GanttRenderState } from './quadBuilder';

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  attribute vec4 a_color;
  uniform vec2 u_resolution;
  varying vec4 v_color;
  void main() {
    vec2 zeroToOne = a_pos / u_resolution;
    vec2 clipSpace = zeroToOne * 2.0 - 1.0;
    gl_Position = vec4(clipSpace.x, -clipSpace.y, 0.0, 1.0);
    v_color = a_color;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    gl_FragColor = v_color;
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * High-performance batched WebGL Gantt renderer (single GPU draw call per frame)
 * with transparent Canvas 2D fallback when WebGL is unavailable.
 */
export class WebGLGanttRenderer {
  private gl: WebGLRenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private program: WebGLProgram | null = null;
  private posBuffer: WebGLBuffer | null = null;
  private colBuffer: WebGLBuffer | null = null;
  private aPosLoc = -1;
  private aColLoc = -1;
  private uResLoc: WebGLUniformLocation | null = null;
  public readonly isWebGL: boolean;

  constructor(private readonly canvas: HTMLCanvasElement) {
    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: false }) as WebGLRenderingContext | null) ||
        canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: false });
    } catch {
      gl = null;
    }

    if (gl && this.initGL(gl)) {
      this.gl = gl;
      this.isWebGL = true;
    } else {
      try {
        this.ctx2d = canvas.getContext('2d');
      } catch {
        this.ctx2d = null;
      }
      this.isWebGL = false;
    }
  }

  private initGL(gl: WebGLRenderingContext): boolean {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return false;
    const prog = gl.createProgram();
    if (!prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return false;
    }

    this.program = prog;
    this.aPosLoc = gl.getAttribLocation(prog, 'a_pos');
    this.aColLoc = gl.getAttribLocation(prog, 'a_color');
    this.uResLoc = gl.getUniformLocation(prog, 'u_resolution');
    this.posBuffer = gl.createBuffer();
    this.colBuffer = gl.createBuffer();
    return Boolean(this.posBuffer && this.colBuffer);
  }

  render(state: Omit<GanttRenderState, 'viewportWidth'> & { viewportWidth?: number }): number {
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const width = Math.max(1, state.viewportWidth ?? (this.canvas.clientWidth || 1));
    const height = Math.max(
      1,
      state.viewportHeight ?? (this.canvas.clientHeight || state.rows.length * state.rowHeight)
    );

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const quads = buildGanttQuads({ ...state, viewportWidth: width, viewportHeight: height });

    if (this.gl && this.program) {
      this.renderWebGL(this.gl, quads, width, height, dpr, state.theme.canvasClear);
    } else if (this.ctx2d) {
      this.render2D(this.ctx2d, quads, width, height, dpr, state.theme.canvasClear);
    }

    return quads.length;
  }

  private renderWebGL(
    gl: WebGLRenderingContext,
    quads: GanttQuad[],
    width: number,
    height: number,
    dpr: number,
    clearColor: [number, number, number, number]
  ): void {
    gl.viewport(0, 0, Math.round(width * dpr), Math.round(height * dpr));
    gl.clearColor(clearColor[0], clearColor[1], clearColor[2], clearColor[3]);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    if (quads.length === 0) return;

    const posData = new Float32Array(quads.length * 12);
    const colData = new Float32Array(quads.length * 24);
    let pi = 0;
    let ci = 0;

    for (const q of quads) {
      const x1 = q.x;
      const y1 = q.y;
      const x2 = q.x + q.w;
      const y2 = q.y + q.h;
      posData[pi++] = x1; posData[pi++] = y1;
      posData[pi++] = x2; posData[pi++] = y1;
      posData[pi++] = x1; posData[pi++] = y2;
      posData[pi++] = x1; posData[pi++] = y2;
      posData[pi++] = x2; posData[pi++] = y1;
      posData[pi++] = x2; posData[pi++] = y2;

      for (let k = 0; k < 6; k += 1) {
        colData[ci++] = q.c[0];
        colData[ci++] = q.c[1];
        colData[ci++] = q.c[2];
        colData[ci++] = q.c[3];
      }
    }

    gl.useProgram(this.program);
    gl.uniform2f(this.uResLoc, width, height);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, posData, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aPosLoc);
    gl.vertexAttribPointer(this.aPosLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, colData, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(this.aColLoc);
    gl.vertexAttribPointer(this.aColLoc, 4, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.TRIANGLES, 0, quads.length * 6);
  }

  private render2D(
    ctx: CanvasRenderingContext2D,
    quads: GanttQuad[],
    width: number,
    height: number,
    dpr: number,
    clearColor: [number, number, number, number]
  ): void {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = `rgba(${Math.round(clearColor[0] * 255)},${Math.round(clearColor[1] * 255)},${Math.round(clearColor[2] * 255)},${clearColor[3]})`;
    ctx.fillRect(0, 0, width, height);
    for (const q of quads) {
      ctx.fillStyle = `rgba(${Math.round(q.c[0] * 255)},${Math.round(q.c[1] * 255)},${Math.round(q.c[2] * 255)},${q.c[3]})`;
      ctx.fillRect(q.x, q.y, q.w, q.h);
    }
    ctx.restore();
  }

  dispose(): void {
    if (this.gl) {
      if (this.posBuffer) this.gl.deleteBuffer(this.posBuffer);
      if (this.colBuffer) this.gl.deleteBuffer(this.colBuffer);
      if (this.program) this.gl.deleteProgram(this.program);
      this.posBuffer = null;
      this.colBuffer = null;
      this.program = null;
    }
  }
}
