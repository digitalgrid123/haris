"use client";

import { useEffect, useRef, useState } from "react";
import type { PortfolioPhoto } from "@/config/photos";
import styles from "./PhotoGallery.module.css";

type Tile = { x: number; y: number; index: number };

export function WebGLGallery({ photos, onOpen, onReady }: { photos: PortfolioPhoto[]; onOpen: (index: number) => void; onReady: (ready: boolean) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [caption, setCaption] = useState<{ x: number; y: number; index: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !photos.length) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) { onReady(false); return; }
    let frame = 0;
    let stopped = false;
    let loaded = 0;
    let announcedReady = false;
    let needsResize = true;
    let width = 0;
    let height = 0;
    let poolColumns = 5;
    let poolRows = 5;
    let offsetX = 0;
    let offsetY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let dragging = false;
    let pointerId: number | null = null;
    let travel = 0;
    let lastX = 0;
    let lastY = 0;
    let startX = 0;
    let startY = 0;
    let previousTime = 0;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const textures: WebGLTexture[] = [];
    const images: HTMLImageElement[] = [];
    const tiles: Tile[] = [];
    const shaders: WebGLShader[] = [];
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;

    function fail() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      onReady(false);
    }

    function shader(type: number, source: string) {
      const value = gl!.createShader(type);
      if (!value) throw Error("Shader unavailable");
      shaders.push(value);
      gl!.shaderSource(value, source);
      gl!.compileShader(value);
      if (!gl!.getShaderParameter(value, gl!.COMPILE_STATUS)) throw Error("Shader compilation failed");
      return value;
    }

    try {
      program = gl.createProgram();
      if (!program) throw Error("Program unavailable");
      gl.attachShader(program, shader(gl.VERTEX_SHADER, `attribute vec2 aPosition;
uniform vec2 uViewport;
uniform vec2 uOffset;
uniform vec2 uVelocity;
varying vec2 vUv;
void main(){
  vec2 p=aPosition*vec2(220.0,340.0);
  float bend=sin(p.x*0.02)*uVelocity.x+cos(p.y*0.02)*uVelocity.y;
  float z=-bend*0.0006;
  float distance=uViewport.y/2.0/tan(0.392699);
  vec2 projected=(p+uOffset)*distance/(distance-z);
  gl_Position=vec4(projected/uViewport*2.0,0.0,1.0);
  vUv=aPosition+0.5;
}`));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision mediump float;
uniform sampler2D uTexture;
uniform float uImageAspect;
uniform float uOpacity;
varying vec2 vUv;
void main(){
  vec2 uv=vUv-0.5;
  float planeAspect=220.0/340.0;
  if(uImageAspect>planeAspect){uv.x*=planeAspect/uImageAspect;}
  else{uv.y*=uImageAspect/planeAspect;}
  vec4 color=texture2D(uTexture,uv+0.5);
  gl_FragColor=vec4(color.rgb,color.a*uOpacity);
}`));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("Program linking failed");
      gl.useProgram(program);
      const vertices = [];
      for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
        const a = x / 20 - 0.5, b = y / 20 - 0.5, c = (x + 1) / 20 - 0.5, d = (y + 1) / 20 - 0.5;
        vertices.push(a, b, c, b, a, d, a, d, c, b, c, d);
      }
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const viewport = gl.getUniformLocation(program, "uViewport");
      const offset = gl.getUniformLocation(program, "uOffset");
      const velocity = gl.getUniformLocation(program, "uVelocity");
      const imageAspect = gl.getUniformLocation(program, "uImageAspect");
      const opacity = gl.getUniformLocation(program, "uOpacity");
      gl.uniform1i(gl.getUniformLocation(program, "uTexture"), 0);
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

      for (const photo of photos) {
        const texture = gl.createTexture();
        if (!texture) throw Error("Texture unavailable");
        textures.push(texture);
        const image = new window.Image();
        images.push(image);
        image.onload = () => {
          if (stopped) return;
          try {
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
            loaded++;
          } catch { fail(); }
        };
        image.onerror = fail;
        image.src = photo.src;
      }

      function resize() {
        width = canvas!.clientWidth;
        height = canvas!.clientHeight;
        poolColumns = Math.ceil(width / 238) + 2;
        poolRows = Math.ceil(height / 358) + 2;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const pixelWidth = Math.round(width * dpr);
        const pixelHeight = Math.round(height * dpr);
        if (canvas!.width !== pixelWidth) canvas!.width = pixelWidth;
        if (canvas!.height !== pixelHeight) canvas!.height = pixelHeight;
        gl!.viewport(0, 0, canvas!.width, canvas!.height);
        gl!.uniform2f(viewport, width, height);
      }

      const observer = new ResizeObserver(() => { needsResize = true; });
      observer.observe(canvas);
      resize();
      const columns = Math.ceil(Math.sqrt(photos.length));
      const rows = Math.ceil(photos.length / columns);
      const wrap = (value: number, range: number) => ((value + range / 2) % range + range) % range - range / 2;

      function render(time: number) {
        if (stopped) return;
        // Resizing clears a canvas. Resize and redraw within the same frame.
        if (needsResize) { resize(); needsResize = false; }
        const step = previousTime ? Math.min((time - previousTime) / 16.667, 3) : 1;
        previousTime = time;
        if (!dragging) { velocityX *= Math.pow(0.94, step); velocityY *= Math.pow(0.94, step); }
        offsetX += velocityX * step;
        offsetY += velocityY * step;
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        tiles.length = 0;
        if (loaded === photos.length && width > 0 && height > 0) {
          gl!.uniform2f(velocity, velocityX, velocityY);
          for (let i = 0; i < poolColumns * poolRows; i++) {
            const col = i % poolColumns, row = Math.floor(i / poolColumns);
            const periodX = poolColumns * 238, periodY = poolRows * 358;
            const rawX = col * 238 - width / 2 - 128 + offsetX;
            const rawY = height / 2 - 170 - row * 358 + offsetY;
            const x = wrap(rawX, periodX), y = wrap(rawY, periodY);
            const worldCol = col + poolColumns * Math.round((rawX - x) / periodX);
            const worldRow = row + poolRows * Math.round((rawY - y) / periodY);
            const index = (((worldRow % rows + rows) % rows * columns + (worldCol % columns + columns) % columns) % photos.length + photos.length) % photos.length;
            tiles.push({ x, y, index });
            gl!.uniform1f(opacity, 1);
            gl!.bindTexture(gl!.TEXTURE_2D, textures[index]);
            gl!.uniform1f(imageAspect, photos[index].width / photos[index].height);
            gl!.uniform2f(offset, x, y);
            gl!.drawArrays(gl!.TRIANGLES, 0, vertices.length / 2);
          }
          if (!announcedReady) {
            announcedReady = true;
            onReady(true);
          }
        }
        canvas!.dataset.offset = `${offsetX.toFixed(1)},${offsetY.toFixed(1)}`;
        frame = requestAnimationFrame(render);
      }

      function hit(clientX: number, clientY: number) {
        const rect = canvas!.getBoundingClientRect();
        const x = clientX - rect.left - width / 2, y = -(clientY - rect.top - height / 2);
        return tiles.find(tile => Math.abs(x - tile.x) < 110 && Math.abs(y - tile.y) < 170);
      }

      function down(event: PointerEvent) {
        if (event.button !== 0 || dragging) return;
        dragging = true;
        pointerId = event.pointerId;
        travel = 0;
        lastX = startX = event.clientX;
        lastY = startY = event.clientY;
        canvas!.setPointerCapture(event.pointerId);
        canvas!.dataset.dragging = "true";
        setCaption(null);
      }

      function move(event: PointerEvent) {
        if (dragging && pointerId === event.pointerId) {
          const dx = event.clientX - lastX, dy = event.clientY - lastY;
          travel += Math.abs(dx) + Math.abs(dy);
          velocityX += dx - 0.4 * velocityX;
          velocityY += -dy - 0.4 * velocityY;
          lastX = event.clientX;
          lastY = event.clientY;
        } else if (fine) {
          const tile = hit(event.clientX, event.clientY);
          setCaption(tile ? { x: tile.x + width / 2, y: -tile.y + height / 2, index: tile.index } : null);
        }
      }

      function up(event: PointerEvent) {
        if (!dragging || pointerId !== event.pointerId) return;
        dragging = false;
        pointerId = null;
        canvas!.dataset.dragging = "false";
        if (travel < 6) { const tile = hit(startX, startY); if (tile) onOpen(tile.index); }
      }

      function cancel() { dragging = false; pointerId = null; canvas!.dataset.dragging = "false"; setCaption(null); }
      function leave() { setCaption(null); }
      function wheel(event: WheelEvent) { event.preventDefault(); velocityX -= event.deltaX * 0.15; velocityY += event.deltaY * 0.15; setCaption(null); }
      function key(event: KeyboardEvent) {
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " "].includes(event.key)) event.preventDefault();
        if (event.key === "ArrowLeft") velocityX += 12;
        if (event.key === "ArrowRight") velocityX -= 12;
        if (event.key === "ArrowUp") velocityY -= 12;
        if (event.key === "ArrowDown") velocityY += 12;
        if (event.key === "Enter" || event.key === " ") { const tile = [...tiles].sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0]; if (tile) onOpen(tile.index); }
      }
      function lost(event: Event) { event.preventDefault(); fail(); }
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", cancel);
      canvas.addEventListener("pointerleave", leave);
      canvas.addEventListener("wheel", wheel, { passive: false });
      canvas.addEventListener("keydown", key);
      canvas.addEventListener("webglcontextlost", lost);
      frame = requestAnimationFrame(render);

      return () => {
        stopped = true;
        cancelAnimationFrame(frame);
        observer.disconnect();
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", cancel);
        canvas.removeEventListener("pointerleave", leave);
        canvas.removeEventListener("wheel", wheel);
        canvas.removeEventListener("keydown", key);
        canvas.removeEventListener("webglcontextlost", lost);
        images.forEach(image => { image.onload = null; image.onerror = null; });
        textures.forEach(texture => gl.deleteTexture(texture));
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        shaders.forEach(value => gl.deleteShader(value));
      };
    } catch {
      fail();
      textures.forEach(texture => gl.deleteTexture(texture));
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      shaders.forEach(value => gl.deleteShader(value));
    }
  }, [photos, onOpen, onReady]);

  return <div className={styles.interactive}><canvas ref={canvasRef} tabIndex={0} role="group" aria-label="Interactive photo gallery. Drag or scroll to explore. Arrow keys pan; Enter opens the center photo." />{caption && <div className={styles.hoverCaption} style={{ left: caption.x, top: caption.y }}><strong>{photos[caption.index].album}</strong><span>{photos[caption.index].alt}</span></div>}</div>;
}
