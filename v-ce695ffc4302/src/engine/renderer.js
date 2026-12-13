// WebGL2 renderer: auto-instanced vertex-coloured meshes, sun + sky light, soft shadows, fog.
// Per frame: r.add(mesh, matrix, tint?, extra?) for every object, then r.render(camera).
import { mat4 } from './math.js';

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec3 aCol;
layout(location=3) in vec4 m0; layout(location=4) in vec4 m1; layout(location=5) in vec4 m2; layout(location=6) in vec4 m3;
layout(location=7) in vec4 aTint; layout(location=8) in vec4 aExtra;
uniform mat4 uVP; uniform mat4 uLVP; uniform float uTime;
out vec3 vW; out vec3 vN; out vec3 vC; out vec4 vL; out vec4 vTint; out float vFlash;
void main(){
  mat4 M = mat4(m0,m1,m2,m3);
  vec3 p = aPos;
  if (aExtra.y > 0.0) { float w = max(p.y,0.0); p.x += sin(uTime*2.0 + m3.x*0.7 + m3.z*0.5)*aExtra.y*w*0.12; p.z += cos(uTime*1.7 + m3.x*0.4)*aExtra.y*w*0.06; }
  vec4 W = M * vec4(p,1.0);
  vW = W.xyz; vN = normalize(mat3(M) * aNrm);
  vC = pow(aCol, vec3(2.2)) * pow(aTint.rgb, vec3(2.2));
  vTint = aTint; vFlash = aExtra.x;
  vL = uLVP * vec4(W.xyz + vN*0.04, 1.0);
  gl_Position = uVP * W;
}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW; in vec3 vN; in vec3 vC; in vec4 vL; in vec4 vTint; in float vFlash;
uniform sampler2DShadow uShadow; uniform float uTexel; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround;
uniform vec3 uFog; uniform vec2 uFogRange; uniform vec3 uEye; uniform int uUnlit;
out vec4 o;
float shadow(){
  vec3 c = vL.xyz / vL.w * 0.5 + 0.5;
  if (c.x<0.0||c.x>1.0||c.y<0.0||c.y>1.0||c.z>1.0) return 1.0;
  float s = 0.0; c.z -= 0.0015;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s += texture(uShadow, vec3(c.xy + vec2(x,y)*uTexel*1.2, c.z));
  return s/9.0;
}
void main(){
  vec3 N = normalize(vN);
  vec3 col;
  if (uUnlit == 1) col = vC;
  else {
    float d = smoothstep(-0.15, 0.65, dot(N, uSun));
    float sh = shadow();
    vec3 hemi = mix(uGround, uSky, N.y*0.5+0.5);
    vec3 V = normalize(uEye - vW);
    float rim = pow(1.0 - max(dot(N,V),0.0), 3.0) * 0.18;
    col = vC * (hemi + uSunCol * d * mix(0.35, 1.0, sh)) + vC * rim;
  }
  col = mix(col, vec3(1.0), vFlash);
  float f = smoothstep(uFogRange.x, uFogRange.y, distance(uEye, vW));
  col = mix(col, pow(uFog, vec3(2.2)), f);
  col = pow(col, vec3(1.0/2.2));
  o = vec4(col, vTint.a);
}`;
const SVS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=3) in vec4 m0; layout(location=4) in vec4 m1; layout(location=5) in vec4 m2; layout(location=6) in vec4 m3; layout(location=8) in vec4 aExtra;
uniform mat4 uLVP; uniform float uTime;
void main(){ vec3 p = aPos; if (aExtra.y > 0.0) { float w=max(p.y,0.0); p.x += sin(uTime*2.0 + m3.x*0.7 + m3.z*0.5)*aExtra.y*w*0.12; }
  gl_Position = uLVP * mat4(m0,m1,m2,m3) * vec4(p,1.0); }`;
const SFS = `#version 300 es
precision mediump float; void main(){}`;

const STRIDE = 24; // floats per instance: mat4 + tint + extra

export class Renderer {
  constructor(canvas, opt = {}) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not supported');
    this.gl = gl;
    this.maxDpr = opt.maxDpr || 2;
    this.shadowSize = opt.shadowSize || 2048;
    this.shadowRadius = opt.shadowRadius || 26;
    this.prog = this._program(VS, FS);
    this.sprog = this._program(SVS, SFS);
    this.u = this._uniforms(this.prog, ['uVP', 'uLVP', 'uTime', 'uShadow', 'uTexel', 'uSun', 'uSunCol', 'uSky', 'uGround', 'uFog', 'uFogRange', 'uEye', 'uUnlit']);
    this.su = this._uniforms(this.sprog, ['uLVP', 'uTime']);
    // shadow map
    this.shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.shadowSize, this.shadowSize);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    this.groups = [];
    this.light = {
      sun: norm([-0.45, 1.0, 0.35]), sunColor: [1.0, 0.93, 0.8], sky: [0.42, 0.46, 0.52], ground: [0.26, 0.24, 0.18],
      fog: [0.68, 0.84, 0.62], fogNear: 45, fogFar: 90, clear: [0.68, 0.84, 0.62],
    };
    this.time = 0;
    this.view = mat4.create(); this.proj = mat4.create(); this.vp = mat4.create();
    this.lview = mat4.create(); this.lproj = mat4.create(); this.lvp = mat4.create();
    this.stats = { draws: 0, instances: 0 };
    this.width = 1; this.height = 1;
  }

  _program(vs, fs) {
    const gl = this.gl;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  _uniforms(p, names) { const o = {}; for (const n of names) o[n] = this.gl.getUniformLocation(p, n); return o; }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr)), h = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.width = w; this.height = h;
  }

  // data from MeshBuilder.build(). opt: { unlit, transparent, castShadow }
  createMesh(data, opt = {}) {
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = (arr, loc, size) => {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); return b;
    };
    buf(data.positions, 0, 3); buf(data.normals, 1, 3); buf(data.colors, 2, 3);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
    const inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    for (let i = 0; i < 6; i++) {
      gl.enableVertexAttribArray(3 + i);
      gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, STRIDE * 4, i * 16);
      gl.vertexAttribDivisor(3 + i, 1);
    }
    gl.bindVertexArray(null);
    const mesh = {
      vao, inst, count: data.indices.length, itype: data.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      bounds: data.bounds, unlit: !!opt.unlit, transparent: !!opt.transparent, castShadow: opt.castShadow !== false && !opt.transparent,
      data: new Float32Array(STRIDE * 16), n: 0, cap: 16, id: this.groups.length,
    };
    this.groups.push(mesh);
    return mesh;
  }

  add(mesh, m, tint, extra) {
    if (mesh.n >= mesh.cap) { const d = new Float32Array(mesh.cap * 2 * STRIDE); d.set(mesh.data); mesh.data = d; mesh.cap *= 2; }
    const o = mesh.n * STRIDE, d = mesh.data;
    d.set(m, o);
    if (tint) { d[o + 16] = tint[0]; d[o + 17] = tint[1]; d[o + 18] = tint[2]; d[o + 19] = tint.length > 3 ? tint[3] : 1; }
    else { d[o + 16] = d[o + 17] = d[o + 18] = d[o + 19] = 1; }
    if (extra) { d[o + 20] = extra[0] || 0; d[o + 21] = extra[1] || 0; d[o + 22] = extra[2] || 0; d[o + 23] = extra[3] || 0; }
    else { d[o + 20] = d[o + 21] = d[o + 22] = d[o + 23] = 0; }
    mesh.n++;
  }

  // camera: { eye:[x,y,z], target:[x,y,z], fov (radians), near, far }
  render(cam, dt = 0) {
    const gl = this.gl, L = this.light;
    this.time += dt;
    this.resize();
    mat4.perspective(this.proj, cam.fov, this.width / this.height, cam.near || 0.5, cam.far || 200);
    mat4.lookAt(this.view, cam.eye, cam.target, [0, 1, 0]);
    mat4.multiply(this.vp, this.proj, this.view);
    // light camera centred on target, snapped to texels to stop shimmering
    const R = this.shadowRadius, t = cam.target, s = L.sun;
    const texel = (2 * R) / this.shadowSize;
    const eye = [t[0] + s[0] * 60, t[1] + s[1] * 60, t[2] + s[2] * 60];
    mat4.lookAt(this.lview, eye, t, [0, 1, 0]);
    this.lview[12] = Math.round(this.lview[12] / texel) * texel;
    this.lview[13] = Math.round(this.lview[13] / texel) * texel;
    mat4.ortho(this.lproj, -R, R, -R, R, 1, 140);
    mat4.multiply(this.lvp, this.lproj, this.lview);

    let draws = 0, inst = 0;
    // upload instance data
    for (const g of this.groups) if (g.n) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.inst);
      gl.bufferData(gl.ARRAY_BUFFER, g.data.subarray(0, g.n * STRIDE), gl.STREAM_DRAW);
    }
    // shadow pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
    gl.viewport(0, 0, this.shadowSize, this.shadowSize);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.CULL_FACE);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    gl.useProgram(this.sprog);
    gl.uniformMatrix4fv(this.su.uLVP, false, this.lvp); gl.uniform1f(this.su.uTime, this.time);
    for (const g of this.groups) if (g.n && g.castShadow && !g.unlit) {
      gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.count, g.itype, 0, g.n); draws++;
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    // main pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(L.clear[0], L.clear[1], L.clear[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.prog);
    const u = this.u;
    gl.uniformMatrix4fv(u.uVP, false, this.vp); gl.uniformMatrix4fv(u.uLVP, false, this.lvp);
    gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uTexel, 1 / this.shadowSize);
    gl.uniform3fv(u.uSun, L.sun); gl.uniform3fv(u.uSunCol, L.sunColor); gl.uniform3fv(u.uSky, L.sky); gl.uniform3fv(u.uGround, L.ground);
    gl.uniform3fv(u.uFog, L.fog); gl.uniform2f(u.uFogRange, L.fogNear, L.fogFar); gl.uniform3fv(u.uEye, cam.eye);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex); gl.uniform1i(u.uShadow, 0);
    for (const pass of [0, 1]) {
      if (pass === 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }
      for (const g of this.groups) {
        if (!g.n || (pass === 1) !== g.transparent) continue;
        gl.uniform1i(u.uUnlit, g.unlit ? 1 : 0);
        gl.bindVertexArray(g.vao); gl.drawElementsInstanced(gl.TRIANGLES, g.count, g.itype, 0, g.n);
        draws++; inst += g.n;
      }
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    this.stats.draws = draws; this.stats.instances = inst;
    for (const g of this.groups) g.n = 0;
  }

  // world -> CSS pixel coords for HTML labels
  project(x, y, z, out = {}) {
    const m = this.vp;
    const cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    out.visible = cw > 0;
    out.x = (cx / cw * 0.5 + 0.5) * this.canvas.clientWidth;
    out.y = (1 - (cy / cw * 0.5 + 0.5)) * this.canvas.clientHeight;
    return out;
  }
}

function norm(a) { const l = Math.hypot(...a); return a.map(v => v / l); }
