import gsap from 'gsap';
import { vertexShader, fragmentShader } from './shaders.js';
import { config } from '../config/app.config.js';
import { hexToRgb01 } from '../utils/color.js';

const MODES = { flow: 0, rings: 1 };

/**
 * Animated WebGL gradient background (raw WebGL, no dependencies).
 * - setScene(name): tweens colors / mode / intensity to a scene from config.scenes.
 * - renderStill(): draws a single frame at any size (used by the share image).
 */
export class GradientBackground {
  constructor(canvas, { scale = 0.5, animate = true, preserveDrawingBuffer = false } = {}) {
    this.canvas = canvas;
    this.scale = scale;
    this.animate = animate;
    this.time = Math.random() * 50;
    this.speed = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1;
    this.pointer = { x: 0, y: 0 };
    this.pointerTarget = { x: 0, y: 0 };

    const scene = config.scenes.intro;
    this.state = {
      mode: MODES[scene.mode] ?? 0,
      intensity: scene.intensity,
      pal: scene.palette.map(hexToRgb01).flat(),
    };
    this.bg = hexToRgb01(config.theme.bg);

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer, powerPreference: 'low-power' });
    if (!gl) throw new Error('WebGL not available');
    this.gl = gl;
    this.program = this.#createProgram();
    this.#setupGeometry();
    this.uniforms = Object.fromEntries(
      ['uRes', 'uTime', 'uMode', 'uIntensity', 'uPointer', 'uBg', 'uPal0', 'uPal1', 'uPal2', 'uPal3'].map((n) => [
        n,
        gl.getUniformLocation(this.program, n),
      ]),
    );

    if (animate) {
      this.resize = this.resize.bind(this);
      window.addEventListener('resize', this.resize);
      this.resize();
      this.tick = this.tick.bind(this);
      gsap.ticker.add(this.tick);
    }
  }

  #compile(type, src) {
    const { gl } = this;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }

  #createProgram() {
    const { gl } = this;
    const prog = gl.createProgram();
    gl.attachShader(prog, this.#compile(gl.VERTEX_SHADER, vertexShader));
    gl.attachShader(prog, this.#compile(gl.FRAGMENT_SHADER, fragmentShader));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    return prog;
  }

  #setupGeometry() {
    const { gl } = this;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  resize() {
    const w = Math.max(1, Math.round(this.canvas.clientWidth * this.scale));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * this.scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  setPointer(x, y) {
    this.pointerTarget.x = x;
    this.pointerTarget.y = y;
  }

  setScene(name, duration = 1.4) {
    const scene = config.scenes[name];
    if (!scene) return;
    const ease = 'power2.inOut';
    gsap.to(this.state, { mode: MODES[scene.mode] ?? 0, intensity: scene.intensity, duration, ease, overwrite: true });
    gsap.to(this.state.pal, { endArray: scene.palette.map(hexToRgb01).flat(), duration, ease, overwrite: true });
  }

  tick(_time, deltaMs) {
    this.time += (deltaMs / 1000) * this.speed;
    this.pointer.x += (this.pointerTarget.x - this.pointer.x) * 0.05;
    this.pointer.y += (this.pointerTarget.y - this.pointer.y) * 0.05;
    this.draw();
  }

  draw() {
    const { gl, uniforms: u, state, canvas } = this;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uMode, state.mode);
    gl.uniform1f(u.uIntensity, state.intensity);
    gl.uniform2f(u.uPointer, this.pointer.x, this.pointer.y);
    gl.uniform3fv(u.uBg, this.bg);
    for (let i = 0; i < 4; i++) gl.uniform3fv(u[`uPal${i}`], state.pal.slice(i * 3, i * 3 + 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Render one frame of a scene at an exact pixel size. */
  renderStill(sceneName, width, height, time = 12.5) {
    const scene = config.scenes[sceneName];
    this.canvas.width = width;
    this.canvas.height = height;
    this.state.mode = MODES[scene.mode] ?? 0;
    this.state.intensity = scene.intensity;
    this.state.pal = scene.palette.map(hexToRgb01).flat();
    this.time = time;
    this.draw();
    return this.canvas;
  }

  destroy() {
    if (this.animate) {
      gsap.ticker.remove(this.tick);
      window.removeEventListener('resize', this.resize);
    }
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
