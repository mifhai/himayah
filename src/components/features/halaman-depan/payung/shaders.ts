/* Shader adegan payung (WebGL2). Warna masuk lewat uniform dari token CSS, jadi tema gelap ikut berlaku. */

const HEADER = `#version 300 es
precision highp float;
precision highp int;
const float PI = 3.14159265;
const float RIBS = 24.;
float hash(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

/** Lengkung rusuk: jarak dari poros, tinggi terhadap puncak, dan arahnya, untuk payung yang terbuka sejauh \`open\`. */
const RIB = `
void rib(float s, float open, out vec2 p, out float a) {
  float a0 = mix(.105, 1.43, open);
  float bend = mix(-.13, -.62, open);
  a = a0 + bend * s;
  p = vec2((cos(a0) - cos(a)) / bend, (sin(a0) - sin(a)) / bend);
}
`;

export const CANOPY_VERTEX = `${HEADER}${RIB}
layout(location = 0) in vec3 aGrid;
layout(location = 1) in vec4 iM0;
layout(location = 2) in vec4 iM1;
layout(location = 3) in vec4 iM2;
layout(location = 4) in vec4 iM3;
layout(location = 5) in vec4 iParam;
uniform mat4 uViewProj;
uniform float uMirror;
uniform float uTime;
out vec3 vWorld;
out vec3 vNormal;
out vec2 vCoord;
out float vRadius;
flat out float vPanel;
flat out vec4 vParam;
void main() {
  float open = iParam.x;
  float t = aGrid.y;
  float bow = 1. - t * t;
  // Tepi kertas melengkung ke dalam di antara dua rusuk.
  float s = aGrid.z * (1. - .05 * bow * smoothstep(.4, 1., aGrid.z));
  vec2 p;
  float a;
  rib(s, open, p, a);
  float fold = 1. - open;
  float half_ = PI / RIBS;
  float r = p.x * cos(half_) / cos(t * half_) * (1. - bow * (.022 * s + .5 * fold * fold));
  float y = p.y - bow * s * .018 * open;
  float phi = (aGrid.x + .5 + t * .5) * 2. * half_;
  float phiMid = (aGrid.x + .5 + t * .18) * 2. * half_;
  mat4 model = mat4(iM0, iM1, iM2, iM3);
  vec4 world = model * vec4(cos(phi) * r, y, sin(phi) * r, 1.);
  vNormal = normalize(mat3(model) * vec3(cos(phiMid) * cos(a), sin(a), sin(phiMid) * cos(a)));
  vWorld = world.xyz;
  vCoord = vec2(t, s);
  vPanel = aGrid.x;
  vRadius = p.x;
  vParam = iParam;
  world.y *= uMirror;
  gl_Position = uViewProj * world;
}`;

export const CANOPY_FRAGMENT = `${HEADER}
in vec3 vWorld;
in vec3 vNormal;
in vec2 vCoord;
in float vRadius;
flat in float vPanel;
flat in vec4 vParam;
uniform vec3 uEye;
uniform float uTime;
uniform float uRain;
uniform vec3 uPalette[25];
uniform vec3 uInner;
uniform vec3 uInnerGlow;
uniform vec3 uShade;
uniform vec4 uDial;
uniform float uDialMix;
uniform vec3 uDialColors[4];
out vec4 color;

float inside(float d) { return clamp(.5 - d / max(fwidth(d), 1e-5), 0., 1.); }
float band(float x, float center, float half_) { return inside(abs(x - center) - half_); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + 1.), f.x), f.y);
}

/** Lukisan di kertas: kelopak, cincin, titik, dan tumpal di tepi. */
vec3 paint(float s, vec3 base, vec3 deep, vec3 petal, vec3 ring, vec3 accent, float style) {
  float wide = style > .5 ? 2. : 1.;
  float cell = vRadius * 2. * PI / RIBS * wide;
  // Letak melintang diambil dari panelnya, bukan dari sudut, supaya garisnya tidak pecah di sambungan panel.
  float x = ((mod(vPanel, wide) + .5 + vCoord.x * .5) / wide - .5) * cell;
  vec3 c = base;
  c = mix(c, deep, inside(s - .19));
  c = mix(c, ring, band(s, .2, .008));
  // Kelopak
  float ly = (s - .43) / .17;
  float lens = sqrt(max(0., 1. - ly * ly));
  c = mix(c, petal, inside(abs(x) - .37 * cell * lens * (1. - .25 * ly)) * step(abs(ly), 1.));
  float sy = (s - .47) / .1;
  float seed = sqrt(max(0., 1. - sy * sy));
  c = mix(c, base, inside(abs(x) - .13 * cell * seed) * step(abs(sy), 1.));
  // Cincin dan titik
  c = mix(c, ring, band(s, .645, .012));
  c = mix(c, accent, band(s, .672, .005));
  c = mix(c, petal, inside(length(vec2(x, s - .735)) - .017));
  // Tumpal
  float ty = (s - .79) / .125;
  c = mix(c, petal, inside(abs(x) - .46 * cell * ty) * step(0., ty) * step(ty, 1.));
  c = mix(c, base, inside(abs(x) - .46 * cell * (ty - .42)) * step(.42, ty) * step(ty, 1.));
  // Tepi
  c = mix(c, deep, inside(.925 - s));
  c = mix(c, ring, band(s, .955, .0065));
  return c;
}

/** Payung sebagai jam: tiga cincin untuk tiga hari, empat belas titik di tepi untuk hari kerja. */
vec3 dial(float s) {
  vec3 base = uDialColors[0], track = uDialColors[1], lit = uDialColors[2], line = uDialColors[3];
  vec3 c = base;
  float turn = (vPanel + .5 + vCoord.x * .5) / RIBS;
  for (int i = 0; i < 3; i++) {
    float mid = .36 + float(i) * .195;
    float on = band(s, mid, .078);
    float filled = inside((turn - uDial[i]) * 6.);
    c = mix(c, mix(track, lit, filled), on);
  }
  // Garis antar-jam
  float cell = vRadius * 2. * PI / RIBS;
  float edge = (1. - abs(vCoord.x)) * .5 * cell;
  c = mix(c, base, inside(edge - .006) * step(.24, s) * step(s, .87));
  // Empat belas titik hari kerja di tepi
  float day = turn * 14.;
  float dx = (fract(day) - .5) * vRadius * 2. * PI / 14.;
  float dot_ = inside(length(vec2(dx, s - .925)) - .024);
  c = mix(c, mix(track, lit, step(floor(day) + .5, uDial.w * 14.)), dot_);
  c = mix(c, line, band(s, .2, .006));
  return c;
}

/** Bekas tetes hujan yang jatuh di kertas: cincin kecil yang melebar lalu hilang. */
float hits(float ang, float s) {
  float sum = 0.;
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 grid = vec2(ang, s * 7. + k * .5);
    vec2 cell = floor(grid);
    float seed = hash2(cell + k * 31.);
    float clock = uTime * mix(.35, .6, seed) + seed * 17.;
    float phase = fract(clock);
    float round_ = floor(clock);
    if (hash2(cell + round_ * 7.7 + k) > uRain * .8) continue;
    vec2 at = .25 + .5 * vec2(hash2(cell + round_ * 3.1), hash2(cell + round_ * 5.3 + 9.));
    vec2 d = (fract(grid) - at) * vec2(vRadius * 2. * PI / RIBS, 1. / 7.);
    float r = .055 * phase;
    float ring = smoothstep(.009, 0., abs(length(d) - r)) * (1. - phase);
    sum += ring + smoothstep(.012, 0., length(d)) * (1. - smoothstep(0., .25, phase));
  }
  return sum;
}

void main() {
  int k = int(vParam.y + .5) * 5;
  vec3 base = uPalette[k], deep = uPalette[k + 1], petal = uPalette[k + 2], ring = uPalette[k + 3], accent = uPalette[k + 4];
  float s = vCoord.y;
  vec3 paper = paint(s, base, deep, petal, ring, accent, vParam.z);
  if (uDialMix > .001 && vParam.w > .5) paper = mix(paper, dial(s), uDialMix);
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vWorld);
  float edge = smoothstep(.72, 1., abs(vCoord.x));
  float grain = noise(vWorld.xz * 46.) * .6 + noise(vWorld.xz * 110. + vWorld.y * 60.) * .4 - .5;
  float drops = uRain > .01 && vParam.w > .5 ? hits(vPanel + .5 + vCoord.x * .5, s) * (1. - .85 * uDialMix) : 0.;
  vec3 c;
  if (dot(n, v) > 0.) {
    float light = dot(n, normalize(vec3(-.45, .8, .5))) * .5 + .5;
    c = paper * mix(uShade, vec3(1.07), smoothstep(.25, .95, light));
    c *= 1. - .13 * edge;
    c += .05 * pow(max(dot(reflect(-v, n), normalize(vec3(-.45, .8, .5))), 0.), 24.);
    c += drops * .22;
  } else {
    // Dari bawah, cahaya langit menembus kertas: lukisannya terlihat samar.
    vec3 glow = mix(uInnerGlow, uInner, smoothstep(.0, .85, s));
    c = glow * mix(vec3(1.), .55 + .6 * paper, .42);
    c *= 1. - .1 * edge;
    c *= 1. - drops * .16;
  }
  c *= 1. + grain * .055;
  color = vec4(c, 1.);
}`;

export const STRUT_VERTEX = `${HEADER}${RIB}
layout(location = 0) in vec4 aShape;
layout(location = 1) in vec4 aEnds;
layout(location = 2) in vec2 aLook;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform float uMirror;
uniform float uOpen;
out vec3 vWorld;
out float vColor;
out float vFace;
vec3 onRib(float index, float s, out vec3 n) {
  vec2 p;
  float a;
  rib(s, uOpen, p, a);
  float phi = index * 2. * PI / RIBS;
  n = vec3(cos(phi) * cos(a), sin(a), sin(phi) * cos(a));
  return vec3(cos(phi) * p.x, p.y, sin(phi) * p.x) - n * .004;
}
void main() {
  vec3 n0, n1, n, p, dir;
  float u = aShape.y;
  if (aShape.x < .5) {
    float s = mix(aEnds.y, aEnds.w, u);
    p = onRib(aEnds.x, s, n);
    dir = normalize(onRib(aEnds.x, s + .01, n1) - onRib(aEnds.x, s - .01, n0));
  } else {
    vec3 from = onRib(aEnds.x, aEnds.y, n0);
    vec3 to;
    if (aShape.x < 1.5) {
      to = onRib(aEnds.z, aEnds.w, n1);
      from -= n0 * .008;
      to -= n1 * .008;
    } else {
      // Penyangga: panjangnya tetap, jadi cincin di gagang naik saat payung dibuka.
      float reach = length(from.xz) - .03;
      float len = .47;
      float phi = aEnds.x * 2. * PI / RIBS;
      to = vec3(cos(phi) * .03, from.y - sqrt(max(len * len - reach * reach, 0.)), sin(phi) * .03);
    }
    p = mix(from, to, u);
    dir = normalize(to - from);
    n = normalize(n0 + vec3(0., 1e-3, 0.));
  }
  vec3 side = normalize(cross(dir, n));
  vec3 up = normalize(cross(side, dir));
  p += side * aShape.z * aLook.x + up * aShape.w * aLook.x * 1.5;
  vec4 world = uModel * vec4(p, 1.);
  vWorld = world.xyz;
  vColor = aLook.y;
  vFace = aShape.w;
  world.y *= uMirror;
  gl_Position = uViewProj * world;
}`;

export const STRUT_FRAGMENT = `${HEADER}
in vec3 vWorld;
in float vColor;
in float vFace;
uniform vec3 uStrut[4];
out vec4 color;
void main() {
  vec3 c = uStrut[int(vColor + .5)];
  color = vec4(c * mix(.82, 1.04, -vFace), 1.);
}`;

export const SOLID_VERTEX = `${HEADER}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aAlong;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform float uMirror;
out vec3 vNormal;
out vec3 vWorld;
out float vAlong;
out vec3 vLocal;
void main() {
  vec4 world = uModel * vec4(aPos, 1.);
  vNormal = mat3(uModel) * aNormal;
  vWorld = world.xyz;
  vAlong = aAlong;
  vLocal = aPos;
  world.y *= uMirror;
  gl_Position = uViewProj * world;
}`;

export const SOLID_FRAGMENT = `${HEADER}
in vec3 vNormal;
in vec3 vWorld;
in float vAlong;
in vec3 vLocal;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uSplit;
uniform float uPlaid;
uniform vec3 uShade;
uniform vec3 uEye;
out vec4 color;
float stripe(float x, float half_) {
  float d = abs(fract(x) - .5) - half_;
  return clamp(.5 - d / max(fwidth(d), 1e-4), 0., 1.);
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 lower = uColorA;
  if (uPlaid > .5) {
    // Sarung kotak-kotak: garis tegak mengikuti sudut badan, garis datar mengikuti tinggi.
    float turn = abs(atan(vLocal.z, vLocal.x)) / PI * 7.;
    float rise = vLocal.y * 9.5;
    float lines = stripe(turn, .1) + stripe(rise, .1);
    float thin = stripe(turn + .5, .025) + stripe(rise + .5, .025);
    lower = mix(lower, lower * .62, min(lines, 1.6) * .6);
    lower = mix(lower, vec3(.98, .93, .76), min(thin, 1.) * .75);
  }
  vec3 base = mix(lower, uColorB, smoothstep(uSplit - .004, uSplit + .004, vLocal.y));
  float light = dot(n, normalize(vec3(-.55, .55, .65))) * .5 + .5;
  vec3 c = base * mix(uShade, vec3(1.06), smoothstep(.12, .92, light));
  // Pantulan lembut dari lantai yang basah
  c += base * .1 * max(-n.y, 0.);
  float rim = pow(1. - max(dot(n, normalize(uEye - vWorld)), 0.), 3.);
  c += rim * .08;
  color = vec4(c, 1.);
}`;

/** Hujan, dan tetes yang jatuh dari ujung rusuk (\`uDrip\` = 1). Digambar sebagai garis tipis berlebar tetap di layar. */
export const RAIN_VERTEX = `${HEADER}${RIB}
layout(location = 0) in vec2 aCorner;
uniform mat4 uViewProj;
uniform mat4 uModel;
uniform vec2 uPixel;
uniform float uTime;
uniform float uRain;
uniform float uDrip;
uniform float uOpen;
uniform vec3 uBox;
uniform vec2 uCenter;
uniform vec4 uShelter;
uniform float uLine;
out float vAlpha;
void main() {
  float id = float(gl_InstanceID);
  vec3 seed = vec3(hash(id), hash(id + 41.3), hash(id + 97.1));
  vec3 a;
  float len;
  vAlpha = 1.;
  bool hidden = false;
  if (uDrip < .5) {
    float speed = mix(5.2, 7.6, seed.z);
    float clock = uTime * speed / uBox.y + seed.x * 7. + seed.y * 13.;
    a = vec3((seed.x - .5) * uBox.x + uCenter.x, uBox.y * (1. - fract(clock)), (seed.y - .5) * uBox.z + uCenter.y);
    a.x += (a.y - 1.5) * .05;
    len = mix(.2, .42, seed.z);
    hidden = hash(id + 7.) > uRain || (distance(a.xz, uShelter.xy) < uShelter.z && a.y < uShelter.w);
    vAlpha = mix(.45, 1., seed.z);
  } else {
    // Satu rusuk satu aliran tetes: membesar di ujung, lalu jatuh.
    float index = mod(id, 24.);
    vec2 p;
    float angle;
    rib(1.03, uOpen, p, angle);
    float phi = index * 2. * PI / 24.;
    vec3 tip = (uModel * vec4(cos(phi) * p.x, p.y, sin(phi) * p.x, 1.)).xyz;
    float period = mix(.9, 1.9, seed.x);
    float phase = fract(uTime / period + seed.y);
    float fall = max(phase - .3, 0.) * period;
    a = tip - vec3(0., 4.9 * fall * fall, 0.);
    len = .035 + fall * .3;
    hidden = a.y < 0. || uRain < .05;
    vAlpha = smoothstep(0., .25, phase) * min(uRain * 2., 1.);
  }
  vec4 lower = uViewProj * vec4(a, 1.);
  vec4 upper = uViewProj * vec4(a + vec3(len * .05 * (1. - uDrip), len, 0.), 1.);
  if (hidden || lower.w < .15 || upper.w < .15) {
    gl_Position = vec4(2., 2., 2., 1.);
    return;
  }
  vec2 along = upper.xy / upper.w - lower.xy / lower.w;
  vec2 dir = normalize(along / uPixel + vec2(1e-4, 0.));
  vec4 at = mix(lower, upper, aCorner.y);
  at.xy += vec2(-dir.y, dir.x) * aCorner.x * uPixel * uLine * mix(.55, 1., seed.z) * at.w;
  gl_Position = at;
  vAlpha *= mix(1., 0., aCorner.y) * smoothstep(.2, 1.2, at.w);
}`;

export const RAIN_FRAGMENT = `${HEADER}
in float vAlpha;
uniform vec4 uColor;
out vec4 color;
void main() {
  float a = vAlpha * uColor.a;
  color = vec4(uColor.rgb * a, a);
}`;

/** Bidang di lantai: genangan cahaya di bawah payung, riak tetes hujan, dan bayangan kaki. */
export const FLOOR_VERTEX = `${HEADER}
layout(location = 0) in vec2 aCorner;
uniform mat4 uViewProj;
uniform float uTime;
uniform float uMode;
uniform float uRain;
uniform vec4 uSpot;
uniform vec4 uShelter;
uniform vec2 uCenter;
uniform vec3 uBox;
out vec2 vCorner;
out float vPhase;
void main() {
  vec2 at = uSpot.xy;
  float size = uSpot.z;
  vPhase = 0.;
  if (uMode > .5) {
    float id = float(gl_InstanceID);
    float clock = uTime * mix(.8, 1.4, hash(id)) + hash(id + 3.) * 9.;
    float round_ = floor(clock);
    vPhase = fract(clock);
    at = uCenter + (vec2(hash(id + round_ * 1.7), hash(id * 1.3 + round_ * 2.9)) - .5) * uBox.xz * .8;
    size = .03 + .17 * vPhase;
    if (hash(id + 7.) > uRain || distance(at, uShelter.xy) < uShelter.z) size = 0.;
  }
  vCorner = aCorner;
  gl_Position = uViewProj * vec4(at.x + aCorner.x * size, .001, at.y + aCorner.y * size, 1.);
}`;

export const FLOOR_FRAGMENT = `${HEADER}
in vec2 vCorner;
in float vPhase;
uniform vec4 uColor;
uniform float uMode;
uniform float uSoft;
out vec4 color;
void main() {
  float d = length(vCorner);
  float a = uMode > .5
    ? smoothstep(.16, 0., abs(d - .82)) * (1. - vPhase)
    : smoothstep(1., uSoft, d);
  a *= uColor.a;
  if (a <= .002) discard;
  color = vec4(uColor.rgb * a, a);
}`;

/** Memudarkan pantulan yang sudah digambar, sehingga latar halaman ikut tampak. */
export const FADE_VERTEX = `${HEADER}
layout(location = 0) in vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0., 1.); }`;

export const FADE_FRAGMENT = `${HEADER}
uniform float uAlpha;
out vec4 color;
void main() { color = vec4(0., 0., 0., uAlpha); }`;
