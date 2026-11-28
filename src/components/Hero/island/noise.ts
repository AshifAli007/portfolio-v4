// Small deterministic noise kit for building geometry on the CPU.

/** Seeded PRNG (mulberry32). */
export function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// 3D simplex noise (Gustavson), output roughly -1..1.
const grad3 = new Float32Array([
    1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0,
    -1, -1,
]);
const perm = new Uint8Array(512);
{
    const r = rng(1337);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const F3 = 1 / 3;
const G3 = 1 / 6;

export function snoise(x: number, y: number, z: number): number {
    const s = (x + y + z) * F3;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const k = Math.floor(z + s);
    const t = (i + j + k) * G3;
    const x0 = x - (i - t);
    const y0 = y - (j - t);
    const z0 = z - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
        if (y0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 1, 0];
        else if (x0 >= z0) [i1, j1, k1, i2, j2, k2] = [1, 0, 0, 1, 0, 1];
        else [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 1, 0, 1];
    } else {
        if (y0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 0, 1, 0, 1, 1];
        else if (x0 < z0) [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 0, 1, 1];
        else [i1, j1, k1, i2, j2, k2] = [0, 1, 0, 1, 1, 0];
    }
    const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3;
    const x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
    const ii = i & 255, jj = j & 255, kk = k & 255;
    let n = 0;
    const corner = (gx: number, xx: number, yy: number, zz: number) => {
        let tt = 0.6 - xx * xx - yy * yy - zz * zz;
        if (tt < 0) return 0;
        const g = (gx % 12) * 3;
        tt *= tt;
        return tt * tt * (grad3[g] * xx + grad3[g + 1] * yy + grad3[g + 2] * zz);
    };
    n += corner(perm[ii + perm[jj + perm[kk]]], x0, y0, z0);
    n += corner(perm[ii + i1 + perm[jj + j1 + perm[kk + k1]]], x1, y1, z1);
    n += corner(perm[ii + i2 + perm[jj + j2 + perm[kk + k2]]], x2, y2, z2);
    n += corner(perm[ii + 1 + perm[jj + 1 + perm[kk + 1]]], x3, y3, z3);
    return 32 * n;
}

export function fbm(x: number, y: number, z: number, oct = 4): number {
    let a = 0.5, f = 1, s = 0, n = 0;
    for (let o = 0; o < oct; o++) {
        s += a * snoise(x * f, y * f, z * f);
        n += a;
        a *= 0.5;
        f *= 2.03;
    }
    return s / n;
}

/** Integer hash to 0..1. */
export function hash1(n: number): number {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
}

/** GLSL value noise + fbm shared by the shaders. */
export const GLSL_NOISE = /* glsl */ `
float ih_hash(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ih_noise(vec3 x){
  vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(ih_hash(i+vec3(0,0,0)),ih_hash(i+vec3(1,0,0)),f.x),
                 mix(ih_hash(i+vec3(0,1,0)),ih_hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(ih_hash(i+vec3(0,0,1)),ih_hash(i+vec3(1,0,1)),f.x),
                 mix(ih_hash(i+vec3(0,1,1)),ih_hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float ih_fbm(vec3 p){ float s=0.0,a=.5; for(int i=0;i<5;i++){ s+=a*ih_noise(p); p=p*2.02+vec3(1.7,9.2,3.1); a*=.5;} return s/.97; }
float ih_hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ih_noise2(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(ih_hash2(i),ih_hash2(i+vec2(1,0)),f.x),mix(ih_hash2(i+vec2(0,1)),ih_hash2(i+vec2(1,1)),f.x),f.y); }
float ih_fbm2(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*ih_noise2(p); p=p*2.03+vec2(3.1,1.7); a*=.5;} return s/.97; }
`;
