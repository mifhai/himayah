/* Hitungan kecil untuk adegan payung: matriks 4x4 kolom demi kolom seperti di WebGL, dan peralihan nilai. */

export type Vec3 = readonly [number, number, number];
export type Mat4 = Float32Array;

export const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Mendekati `target` dengan laju tetap, tidak bergantung pada banyaknya frame per detik. */
export const damp = (current: number, target: number, rate: number, seconds: number) =>
  lerp(current, target, 1 - Math.exp(-rate * seconds));

/** Proyeksi perspektif. `shiftX` dan `shiftY` menggeser gambar di layar (-1 sampai 1) tanpa mengubah sudut pandang. */
export function perspective(out: Mat4, fovY: number, aspect: number, shiftX: number, shiftY: number): Mat4 {
  const near = 0.05;
  const far = 60;
  const f = 1 / Math.tan(fovY / 2);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[8] = -shiftX;
  out[9] = -shiftY;
  out[10] = (near + far) / (near - far);
  out[11] = -1;
  out[14] = (2 * near * far) / (near - far);
  return out;
}

export function lookAt(out: Mat4, eye: Vec3, target: Vec3, roll: number): Mat4 {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl;
  zy /= zl;
  zz /= zl;
  // Sumbu kanan = atas dunia × z. Kamera tidak pernah persis tegak lurus, jadi panjangnya tidak nol.
  let xx = zz;
  let xz = -zx;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl;
  xz /= xl;
  const yx = zy * xz;
  const yy = zz * xx - zx * xz;
  const yz = -zy * xx;
  const c = Math.cos(roll);
  const s = Math.sin(roll);
  const rx: Vec3 = [xx * c + yx * s, yy * s, xz * c + yz * s];
  const ry: Vec3 = [yx * c - xx * s, yy * c, yz * c - xz * s];
  out[0] = rx[0];
  out[1] = ry[0];
  out[2] = zx;
  out[3] = 0;
  out[4] = rx[1];
  out[5] = ry[1];
  out[6] = zy;
  out[7] = 0;
  out[8] = rx[2];
  out[9] = ry[2];
  out[10] = zz;
  out[11] = 0;
  out[12] = -(rx[0] * eye[0] + rx[1] * eye[1] + rx[2] * eye[2]);
  out[13] = -(ry[0] * eye[0] + ry[1] * eye[1] + ry[2] * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

export function multiply(out: Mat4, a: Mat4, b: Mat4): Mat4 {
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) sum += (a[k * 4 + row] ?? 0) * (b[column * 4 + k] ?? 0);
      out[column * 4 + row] = sum;
    }
  }
  return out;
}

/** Letak benda: digeser, dimiringkan sejauh `tilt` ke arah `heading`, diputar `spin` pada porosnya, lalu diperbesar. */
export function place(
  out: Mat4,
  position: Vec3,
  scale: number,
  tilt: number,
  heading: number,
  spin: number,
  offset = 0
): Mat4 {
  // Miring = putar pada sumbu mendatar yang tegak lurus arah `heading` (rumus Rodrigues untuk sumbu di bidang xz).
  const ax = Math.sin(heading);
  const az = -Math.cos(heading);
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const k = 1 - c;
  const m00 = c + ax * ax * k;
  const m01 = -az * s;
  const m02 = ax * az * k;
  const m10 = az * s;
  const m11 = c;
  const m12 = -ax * s;
  const m20 = az * ax * k;
  const m21 = ax * s;
  const m22 = c + az * az * k;
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  out[0] = (m00 * cs - m02 * sn) * scale;
  out[1] = (m10 * cs - m12 * sn) * scale;
  out[2] = (m20 * cs - m22 * sn) * scale;
  out[3] = 0;
  out[4] = m01 * scale;
  out[5] = m11 * scale;
  out[6] = m21 * scale;
  out[7] = 0;
  out[8] = (m00 * sn + m02 * cs) * scale;
  out[9] = (m10 * sn + m12 * cs) * scale;
  out[10] = (m20 * sn + m22 * cs) * scale;
  out[11] = 0;
  // `offset`: jarak titik tumpu miring ke titik nol benda, sepanjang porosnya.
  out[12] = position[0] + m01 * offset;
  out[13] = position[1] + m11 * offset;
  out[14] = position[2] + m21 * offset;
  out[15] = 1;
  return out;
}
