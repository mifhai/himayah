/*
 * Adegan payung: satu payung 3D, hujan, dan orang-orangan kayu di bawahnya, digambar langsung dengan WebGL2 tanpa
 * pustaka. Pemakainya menggerakkan adegan lewat angka-angka di `SceneState`; di sini tidak ada urusan gulir atau DOM.
 */

import { canopyMesh, ellipseProfile, latheMesh, smoothProfile, strutMesh, tubeMesh, type Mesh } from "./geometry";
import { lerp, lookAt, multiply, perspective, place, type Mat4, type Vec3 } from "./math";
import {
  CANOPY_FRAGMENT,
  CANOPY_VERTEX,
  FADE_FRAGMENT,
  FADE_VERTEX,
  FLOOR_FRAGMENT,
  FLOOR_VERTEX,
  RAIN_FRAGMENT,
  RAIN_VERTEX,
  SOLID_FRAGMENT,
  SOLID_VERTEX,
  STRUT_FRAGMENT,
  STRUT_VERTEX,
} from "./shaders";
import type { SceneColors, SceneState } from "./state";

/** Panjang satu rusuk dan tinggi puncak payung dari lantai. */
const RIB_LENGTH = 1.75;
const HUB_HEIGHT = 3;
const RAIN_BOX: Vec3 = [11, 7.5, 11];
const RAIN_DROPS = 900;
const RIPPLES = 90;

interface GpuMesh {
  vao: WebGLVertexArrayObject;
  count: number;
}

type Uniforms = Map<string, WebGLUniformLocation | null>;

interface Program {
  handle: WebGLProgram;
  uniforms: Uniforms;
}

export interface UmbrellaScene {
  draw: (state: SceneState, seconds: number) => void;
  setColors: (colors: SceneColors) => void;
  resize: (width: number, height: number, ratio: number) => void;
  destroy: () => void;
}

function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string): Program {
  const handle = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Shader tidak bisa dibuat");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(handle);
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) {
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader)).join("\n");
    throw new Error(`Shader payung gagal: ${gl.getProgramInfoLog(handle) ?? ""}\n${logs}`);
  }
  return { handle, uniforms: new Map() };
}

/** Letak titik di rusuk terhadap puncak payung, dalam panjang rusuk. Sama dengan `rib` di shader. */
function ribPoint(s: number, open: number): { radius: number; height: number } {
  const a0 = lerp(0.105, 1.43, open);
  const bend = lerp(-0.13, -0.62, open);
  const a = a0 + bend * s;
  return { radius: (Math.cos(a0) - Math.cos(a)) / bend, height: (Math.sin(a0) - Math.sin(a)) / bend };
}

/** Tinggi cincin penyangga di gagang, sama dengan hitungan penyangga di `STRUT_VERTEX`. */
function runnerHeight(open: number): number {
  const joint = ribPoint(0.5, open);
  const reach = joint.radius - 0.03;
  return joint.height - Math.sqrt(Math.max(0.47 * 0.47 - reach * reach, 0));
}

/** Payung lain di sekitar payung utama, disusun renggang seperti kerumunan dilihat dari atas. */
function crowdLayout() {
  const spots: { x: number; z: number; scale: number; palette: number; style: number; spin: number; far: number }[] = [];
  const step = 2.62;
  for (let row = -5; row <= 5; row++) {
    for (let column = -6; column <= 6; column++) {
      const id = (row + 9) * 31 + column + 17;
      const noise = (n: number) => {
        const v = Math.sin(id * 12.9898 + n * 78.233) * 43758.5453;
        return v - Math.floor(v);
      };
      const x = (column + (row % 2 === 0 ? 0 : 0.5)) * step + (noise(1) - 0.5) * 0.7;
      const z = row * step * 0.88 + (noise(2) - 0.5) * 0.7;
      const far = Math.hypot(x, z);
      if (far < 2.1 || far > 15) continue;
      spots.push({
        x,
        z,
        scale: 0.62 + noise(3) * 0.24,
        palette: Math.floor(noise(4) * 5),
        style: noise(5) > 0.5 ? 1 : 0,
        spin: noise(6) * 6.28,
        far,
      });
    }
  }
  return spots;
}

export function createUmbrellaScene(canvas: HTMLCanvasElement, initialColors: SceneColors): UmbrellaScene | null {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: "low-power",
  });
  if (!context) return null;
  const gl = context;

  const programs = {
    canopy: compile(gl, CANOPY_VERTEX, CANOPY_FRAGMENT),
    strut: compile(gl, STRUT_VERTEX, STRUT_FRAGMENT),
    solid: compile(gl, SOLID_VERTEX, SOLID_FRAGMENT),
    rain: compile(gl, RAIN_VERTEX, RAIN_FRAGMENT),
    floor: compile(gl, FLOOR_VERTEX, FLOOR_FRAGMENT),
    fade: compile(gl, FADE_VERTEX, FADE_FRAGMENT),
  };
  let program = programs.canopy;
  const select = (next: Program) => {
    program = next;
    gl.useProgram(next.handle);
  };
  const at = (name: string) => {
    let location = program.uniforms.get(name);
    if (location === undefined) {
      location = gl.getUniformLocation(program.handle, name);
      program.uniforms.set(name, location);
    }
    return location;
  };

  const buffers: WebGLBuffer[] = [];
  const arrays: WebGLVertexArrayObject[] = [];
  const upload = (target: number, data: Float32Array | Uint16Array, usage: number = gl.STATIC_DRAW) => {
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, usage);
    return buffer;
  };
  const mesh = (source: Mesh, sizes: readonly number[]): GpuMesh => {
    const vao = gl.createVertexArray();
    arrays.push(vao);
    gl.bindVertexArray(vao);
    upload(gl.ARRAY_BUFFER, source.data);
    const stride = sizes.reduce((sum, size) => sum + size, 0) * 4;
    let offset = 0;
    sizes.forEach((size, location) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
      offset += size * 4;
    });
    upload(gl.ELEMENT_ARRAY_BUFFER, source.index);
    return { vao, count: source.index.length };
  };

  const SOLID = [3, 3, 1] as const;
  // Kaitnya menyentuh lantai saat payung berdiri tegak.
  const hookRadius = 0.085;
  const shaftBottom = -(HUB_HEIGHT - 0.04) / RIB_LENGTH + hookRadius + 0.02;
  const hook = Array.from({ length: 17 }, (_, i) => {
    const angle = Math.PI + (i / 16) * Math.PI * 1.08;
    return [hookRadius + Math.cos(angle) * hookRadius, shaftBottom + Math.sin(angle) * hookRadius] as const;
  });
  const meshes = {
    canopy: mesh(canopyMesh(), [3]),
    struts: mesh(strutMesh(), [4, 4, 2]),
    shaft: mesh(latheMesh([[0.0155, shaftBottom], [0.0155, -0.4], [0.0155, 0.03]], 16), SOLID),
    hook: mesh(tubeMesh([[0, shaftBottom + 0.12], ...hook], 0.0195, 14), SOLID),
    collar: mesh(latheMesh([[0, -0.03], [0.032, -0.03], [0.034, 0], [0.03, 0.035], [0, 0.035]], 18), SOLID),
    // Pucuk payung runcing seperti pucuk kubah di logo.
    finial: mesh(
      latheMesh(
        smoothProfile([[0.072, -0.012], [0.056, 0.012], [0.03, 0.03], [0.019, 0.05], [0.029, 0.072], [0.021, 0.096], [0.008, 0.12], [0, 0.165]], 4),
        22
      ),
      SOLID
    ),
    body: mesh(
      latheMesh(
        [
          [0, 0],
          [0.19, 0],
          ...smoothProfile([[0.208, 0.012], [0.217, 0.05], [0.213, 0.22], [0.198, 0.44], [0.174, 0.61], [0.14, 0.75], [0.09, 0.84], [0, 0.88]], 4),
        ],
        32
      ),
      SOLID
    ),
    head: mesh(latheMesh(ellipseProfile(0.142, 0.15, 0.98, 14), 24), SOLID),
    peci: mesh(latheMesh([[0.146, 1.0], [0.149, 1.03], [0.138, 1.15], [0.13, 1.162], [0, 1.166]], 26), SOLID),
    veil: mesh(
      latheMesh(
        smoothProfile([[0.236, 0.6], [0.24, 0.63], [0.214, 0.74], [0.176, 0.84], [0.163, 0.93], [0.165, 1.0], [0.15, 1.08], [0.105, 1.143], [0, 1.172]], 4),
        32
      ),
      SOLID
    ),
    face: mesh(latheMesh(ellipseProfile(0.098, 0.118, 0, 12), 20), SOLID),
  };

  // Tudung digambar berulang untuk kerumunan: 16 angka letak dan 4 angka sifat per payung.
  const crowd = crowdLayout();
  const INSTANCE = 20;
  const instances = new Float32Array((crowd.length + 1) * INSTANCE);
  gl.bindVertexArray(meshes.canopy.vao);
  const instanceBuffer = upload(gl.ARRAY_BUFFER, instances, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 5; i++) {
    gl.enableVertexAttribArray(1 + i);
    gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, INSTANCE * 4, i * 16);
    gl.vertexAttribDivisor(1 + i, 1);
  }

  const quad = (corners: number[]): WebGLVertexArrayObject => {
    const vao = gl.createVertexArray();
    arrays.push(vao);
    gl.bindVertexArray(vao);
    upload(gl.ARRAY_BUFFER, new Float32Array(corners));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return vao;
  };
  const square = quad([-1, -1, 1, -1, -1, 1, 1, 1]);
  const streak = quad([-1, 0, 1, 0, -1, 1, 1, 1]);

  let colors = initialColors;
  let width = 1;
  let height = 1;
  const projection = new Float32Array(16);
  const view = new Float32Array(16);
  const viewProjection = new Float32Array(16);
  const umbrella = new Float32Array(16);
  const model = new Float32Array(16);
  const local = new Float32Array(16);
  const face = new Float32Array(16);

  function drawSolid(target: GpuMesh, matrix: Mat4, colorA: Vec3, colorB: Vec3 = colorA, split = -99, plaid = false) {
    gl.uniformMatrix4fv(at("uModel"), false, matrix);
    gl.uniform1f(at("uPlaid"), plaid ? 1 : 0);
    gl.uniform3fv(at("uColorA"), colorA);
    gl.uniform3fv(at("uColorB"), colorB);
    gl.uniform1f(at("uSplit"), split);
    gl.bindVertexArray(target.vao);
    gl.drawElements(gl.TRIANGLES, target.count, gl.UNSIGNED_SHORT, 0);
  }

  function drawPerson(
    kind: "peci" | "veil",
    x: number,
    z: number,
    scale: number,
    facing: number,
    lean: number,
    look: { top: Vec3; bottom: Vec3; cover: Vec3 }
  ) {
    if (scale < 0.02) return;
    place(model, [x, 0, z], scale, lean, facing, 0);
    // Yang berpeci memakai sarung.
    drawSolid(meshes.body, model, look.bottom, look.top, 0.43, kind === "peci");
    if (kind === "peci") {
      drawSolid(meshes.head, model, colors.skin);
      drawSolid(meshes.peci, model, look.cover);
      return;
    }
    drawSolid(meshes.veil, model, look.cover);
    // Wajah polos tanpa raut, menghadap ke arah `facing`.
    place(local, [Math.cos(facing) * 0.092, 0.985, Math.sin(facing) * 0.092], 1, 0, 0, 0);
    multiply(face, model, local);
    drawSolid(meshes.face, face, colors.skin);
  }

  function writeInstance(slot: number, matrix: Mat4, open: number, palette: number, style: number, main: number) {
    instances.set(matrix, slot * INSTANCE);
    instances[slot * INSTANCE + 16] = open;
    instances[slot * INSTANCE + 17] = palette;
    instances[slot * INSTANCE + 18] = style;
    instances[slot * INSTANCE + 19] = main;
  }

  function drawObjects(state: SceneState, mirror: 1 | -1, umbrellas: number) {
    select(programs.canopy);
    gl.uniformMatrix4fv(at("uViewProj"), false, viewProjection);
    gl.uniform1f(at("uMirror"), mirror);
    gl.uniform1f(at("uTime"), state.time);
    gl.uniform1f(at("uRain"), state.rain);
    gl.uniform3f(at("uEye"), state.eyeX, state.eyeY * mirror, state.eyeZ);
    gl.uniform3fv(at("uPalette"), colors.palette);
    gl.uniform3fv(at("uInner"), colors.inner);
    gl.uniform3fv(at("uInnerGlow"), colors.innerGlow);
    gl.uniform3fv(at("uShade"), colors.shade);
    gl.uniform4f(at("uDial"), state.day1, state.day2, state.day3, state.workdays);
    gl.uniform1f(at("uDialMix"), state.dial);
    gl.uniform3fv(at("uDialColors"), colors.dial);
    gl.bindVertexArray(meshes.canopy.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, meshes.canopy.count, gl.UNSIGNED_SHORT, 0, umbrellas);

    select(programs.strut);
    gl.uniformMatrix4fv(at("uViewProj"), false, viewProjection);
    gl.uniformMatrix4fv(at("uModel"), false, umbrella);
    gl.uniform1f(at("uMirror"), mirror);
    gl.uniform1f(at("uOpen"), state.open);
    gl.uniform3fv(at("uStrut"), colors.strut);
    gl.bindVertexArray(meshes.struts.vao);
    gl.drawElements(gl.TRIANGLES, meshes.struts.count, gl.UNSIGNED_SHORT, 0);

    select(programs.solid);
    gl.uniformMatrix4fv(at("uViewProj"), false, viewProjection);
    gl.uniform1f(at("uMirror"), mirror);
    gl.uniform3fv(at("uShade"), colors.shade);
    gl.uniform3f(at("uEye"), state.eyeX, state.eyeY * mirror, state.eyeZ);
    drawSolid(meshes.shaft, umbrella, colors.wood);
    drawSolid(meshes.hook, umbrella, colors.handle);
    drawSolid(meshes.finial, umbrella, colors.handle);
    place(local, [0, runnerHeight(state.open), 0], 1, 0, 0, 0);
    multiply(model, umbrella, local);
    drawSolid(meshes.collar, model, colors.handle);

    const { people } = colors;
    drawPerson("peci", state.childX, state.childZ, 0.82 * state.child, state.childFacing, state.childLean, people.child);
    drawPerson("veil", state.friendX, state.friendZ, 0.8 * state.friend, 1.9, 0, people.friend);
    drawPerson("veil", -0.62, 0.02, 1.2 * state.adult1, 1.1, 0, people.mother);
    drawPerson("peci", 0.74, -0.12, 1.24 * state.adult2, 2, 0, people.teacher);
    drawPerson("veil", lerp(3.6, 0.06, state.adult3), -0.62, 1.16 * Math.min(state.adult3 * 3, 1), 1.6, 0, people.outsider);
    drawPerson("peci", state.parentX, state.parentZ, 1.26 * state.parent, 1.1, 0, people.father);
  }

  /** Titik di ketinggian payung yang ditunjuk kursor. */
  function pointAt(state: SceneState, fovY: number, aspect: number): readonly [x: number, z: number] {
    const reach = Math.tan(fovY / 2);
    const sideways = (state.pointerX - state.shiftX) * reach * aspect;
    const upward = (state.pointerY - state.shiftY) * reach;
    const ray = (axis: 0 | 1 | 2) =>
      (view[axis * 4] ?? 0) * sideways + (view[axis * 4 + 1] ?? 0) * upward - (view[axis * 4 + 2] ?? 0);
    const down = ray(1);
    const t = Math.abs(down) < 1e-4 ? 0 : (2 - state.eyeY) / down;
    return [state.eyeX + ray(0) * t, state.eyeZ + ray(2) * t];
  }

  function draw(state: SceneState, seconds: number) {
    if (gl.isContextLost()) return;
    const cosEl = Math.cos(state.elevation);
    state.eyeX = state.targetX + state.distance * cosEl * Math.sin(state.azimuth);
    state.eyeY = state.targetY + state.distance * Math.sin(state.elevation);
    state.eyeZ = state.targetZ + state.distance * cosEl * Math.cos(state.azimuth);
    state.time = seconds;

    // `fov` berlaku untuk sisi layar yang lebih pendek, supaya ukuran payung sepadan di ponsel dan layar lebar.
    const aspect = width / height;
    const fovY = aspect >= 1 ? state.fov : 2 * Math.atan(Math.tan(state.fov / 2) / aspect);
    perspective(projection, fovY, aspect, state.shiftX, state.shiftY);
    lookAt(view, [state.eyeX, state.eyeY, state.eyeZ], [state.targetX, state.targetY, state.targetZ], state.roll);
    multiply(viewProjection, projection, view);

    place(umbrella, [state.umbrellaX, state.lift, 0], RIB_LENGTH, state.tilt, state.heading, state.spin, HUB_HEIGHT);
    writeInstance(0, umbrella, state.open, 0, 0, 1);
    let umbrellas = 1;
    if (state.crowd > 0.001) {
      const [handX, handZ] = pointAt(state, fovY, aspect);
      for (const spot of crowd) {
        const open = Math.min(Math.max(state.crowd * 2.4 - spot.far * 0.1, 0), 1);
        if (open <= 0.01) continue;
        const eased = open * open * (3 - 2 * open);
        const bob = Math.sin(seconds * 0.7 + spot.spin) * 0.03;
        // Payung di dekat kursor merunduk menjauh, seperti tersapu angin.
        const awayX = spot.x - handX;
        const awayZ = spot.z - handZ;
        const push = state.gust * Math.exp(-(awayX * awayX + awayZ * awayZ) / 9);
        const tilt = 0.05 + push * 0.5;
        const heading = push > 0.02 ? Math.atan2(awayZ, awayX) : spot.spin;
        place(model, [spot.x, bob, spot.z], RIB_LENGTH * spot.scale, tilt, heading, spot.spin + seconds * 0.03 + push * 0.5, HUB_HEIGHT * 0.78);
        writeInstance(umbrellas, model, eased, spot.palette, spot.style, 0);
        umbrellas += 1;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, umbrellas * INSTANCE);

    const edge = ribPoint(1, state.open);
    const lean = Math.sin(state.tilt) * (HUB_HEIGHT + edge.height * RIB_LENGTH);
    const shelter = [
      state.umbrellaX + Math.cos(state.heading) * lean,
      Math.sin(state.heading) * lean,
      edge.radius * RIB_LENGTH * 1.02,
      HUB_HEIGHT + 0.1 + state.lift,
    ] as const;

    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Pantulan di lantai basah: benda digambar terbalik, lalu dipudarkan.
    const grounded = state.eyeY > 0.05 && state.mirror > 0.01;
    if (grounded) {
      drawObjects(state, -1, 1);
      select(programs.fade);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ZERO, gl.SRC_ALPHA);
      gl.uniform1f(at("uAlpha"), state.mirror);
      gl.bindVertexArray(square);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (state.eyeY > 0.05) {
      select(programs.floor);
      gl.disable(gl.DEPTH_TEST);
      gl.uniformMatrix4fv(at("uViewProj"), false, viewProjection);
      gl.uniform1f(at("uTime"), seconds);
      gl.uniform1f(at("uRain"), state.rain);
      gl.uniform3fv(at("uBox"), RAIN_BOX);
      gl.uniform2f(at("uCenter"), state.targetX, state.targetZ);
      gl.uniform4f(at("uShelter"), ...shelter);
      gl.bindVertexArray(square);
      gl.uniform1f(at("uMode"), 0);
      if (state.pool > 0.01) {
        gl.uniform1f(at("uSoft"), 0.35);
        gl.uniform4f(at("uSpot"), shelter[0], shelter[1], shelter[2] * 1.25, 0);
        gl.uniform4f(at("uColor"), ...colors.pool, state.pool);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      const shadow = (x: number, z: number, radius: number, strength: number) => {
        if (strength < 0.02) return;
        gl.uniform4f(at("uSpot"), x, z, radius, 0);
        gl.uniform4f(at("uColor"), ...colors.shadow, 0.3 * Math.min(strength, 1));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      gl.uniform1f(at("uSoft"), 0.2);
      shadow(state.childX, state.childZ, 0.3, state.child);
      shadow(state.friendX, state.friendZ, 0.3, state.friend);
      shadow(-0.62, 0.02, 0.42, state.adult1);
      shadow(0.74, -0.12, 0.42, state.adult2);
      shadow(lerp(3.6, 0.06, state.adult3), -0.62, 0.42, state.adult3 * 2);
      shadow(state.parentX, state.parentZ, 0.42, state.parent);
      shadow(state.umbrellaX + 0.14, 0, 0.26, state.mirror * 5 * Math.max(1 - state.lift, 0));
      if (state.rain > 0.01) {
        gl.uniform1f(at("uMode"), 1);
        gl.uniform4f(at("uColor"), ...colors.rain, 0.5);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, RIPPLES);
      }
      gl.enable(gl.DEPTH_TEST);
    }

    gl.disable(gl.BLEND);
    drawObjects(state, 1, umbrellas);

    if (state.rain > 0.01) {
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      select(programs.rain);
      gl.uniformMatrix4fv(at("uViewProj"), false, viewProjection);
      gl.uniformMatrix4fv(at("uModel"), false, umbrella);
      gl.uniform2f(at("uPixel"), 2 / width, 2 / height);
      gl.uniform1f(at("uTime"), seconds);
      gl.uniform1f(at("uRain"), state.rain);
      gl.uniform1f(at("uOpen"), state.open);
      gl.uniform3fv(at("uBox"), RAIN_BOX);
      gl.uniform2f(at("uCenter"), state.targetX, state.targetZ);
      gl.uniform4f(at("uShelter"), ...shelter);
      gl.uniform1f(at("uLine"), Math.max(1, height / 760));
      gl.bindVertexArray(streak);
      gl.uniform1f(at("uDrip"), 0);
      gl.uniform4f(at("uColor"), ...colors.rain, state.rainAlpha);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, RAIN_DROPS);
      gl.uniform1f(at("uDrip"), 1);
      gl.uniform4f(at("uColor"), ...colors.rain, Math.min(state.rainAlpha * 1.8, 1));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 24);
    }
    gl.bindVertexArray(null);
  }

  return {
    draw,
    setColors: (next) => {
      colors = next;
    },
    resize: (nextWidth, nextHeight, ratio) => {
      width = Math.max(1, Math.round(nextWidth * ratio));
      height = Math.max(1, Math.round(nextHeight * ratio));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    },
    destroy: () => {
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      arrays.forEach((vao) => gl.deleteVertexArray(vao));
      Object.values(programs).forEach((item) => gl.deleteProgram(item.handle));
    },
  };
}
