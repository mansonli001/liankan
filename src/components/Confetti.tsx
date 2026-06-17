'use client'
import { useEffect, useRef } from 'react'

/**
 * 通关庆祝彩带（移植自 zip2 WebGL shader）。
 * - 透明全屏覆盖层，pointer-events:none，不挡交互
 * - 挂载即渲染，卸载即销毁（cancelAF + 释放 program/buffer/shader）
 * - 无 WebGL 时静默降级（不渲染）
 */
export default function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = (canvas.getContext('webgl', { premultipliedAlpha: false, alpha: true }) ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return // 无 WebGL：静默降级

    function syncSize() {
      const w = canvas!.clientWidth || window.innerWidth
      const h = canvas!.clientHeight || window.innerHeight
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w
        canvas!.height = h
      }
    }

    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncSize)
      ro.observe(canvas)
    }
    syncSize()

    const vsSrc = `attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`

    const fsSrc = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
float random(vec2 st){ return fract(sin(dot(st.xy, vec2(12.9898,78.233)))*43758.5453123); }
void main(){
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec3 color = vec3(0.0);
  for(int i=0;i<48;i++){
    float t = u_time * 0.9;
    float id = float(i);
    vec2 pos = vec2(random(vec2(id,1.0)), 1.2 - fract(t + random(vec2(id,2.0))));
    pos.x += sin(t*2.0 + id) * 0.05;
    float dist = distance(uv, pos);
    float size = 0.008 + random(vec2(id,3.0)) * 0.014;
    if(dist < size){
      float seed = random(vec2(id,4.0));
      if(seed < 0.25) color = vec3(0.29,0.87,0.50);      // 绿 #4ade80
      else if(seed < 0.5) color = vec3(1.0,0.92,0.23);   // 黄 #ffeb3b
      else if(seed < 0.75) color = vec3(0.86,0.41,0.19); // 橙 #dc6830
      else color = vec3(0.73,0.10,0.10);                 // 红 #ba1a1a
      color *= 0.8 + 0.2 * sin(u_time*10.0 + id);
    }
  }
  gl_FragColor = vec4(color, color == vec3(0.0) ? 0.0 : 1.0);
}`

    function compile(type: number, src: string): WebGLShader | null {
      const s = gl!.createShader(type)
      if (!s) return null
      gl!.shaderSource(s, src)
      gl!.compileShader(s)
      return s
    }

    const vs = compile(gl.VERTEX_SHADER, vsSrc)
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const posLoc = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uRes = gl.getUniformLocation(prog, 'u_resolution')

    gl.clearColor(0, 0, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    let raf = 0
    const start = performance.now()
    const render = (now: number) => {
      if (typeof ResizeObserver === 'undefined') syncSize()
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (uTime) gl.uniform1f(uTime, (now - start) * 0.001)
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(render)
    }
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
      gl.deleteBuffer(buf)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteProgram(prog)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-[60]"
      style={{ display: 'block' }}
      aria-hidden="true"
    />
  )
}
