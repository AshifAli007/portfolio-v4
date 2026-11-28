import * as THREE from "three";
import { GLSL_NOISE, rng } from "./noise";
import { topHeight } from "./rock";

/**
 * Waterfall off the right edge. Ribbons use a scroll coordinate
 * q = sqrt(s)*K - t*c, so streak features accelerate like falling water
 * (s ~ t^2) without the shear that a per-row speed would accumulate.
 */

export interface WaterUniforms {
    uTime: { value: number };
    uWaterLit: { value: THREE.Color };
    uWaterShade: { value: THREE.Color };
    uMistCol: { value: THREE.Color };
    uOpacity: { value: number };
    uPixel: { value: number };
}

const FALL = 3.4;

function ribbon(path: (s: number) => THREE.Vector3, side: THREE.Vector3, width: (s: number) => number, seg: number) {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
        const s = i / seg;
        const P = path(s);
        const w = width(s);
        for (let k = 0; k <= 1; k++) {
            const o = (k - 0.5) * w;
            pos.push(P.x + side.x * o, P.y + side.y * o, P.z + side.z * o);
            uv.push(k, s);
        }
    }
    for (let i = 0; i < seg; i++) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
}

const fallFrag = (speed: number, k: number, alpha: number) => /* glsl */ `
uniform float uTime; uniform vec3 uWaterLit; uniform vec3 uWaterShade; uniform vec3 uMistCol; uniform float uOpacity;
varying vec2 vUv;
${GLSL_NOISE}
void main(){
  float a = vUv.x, s = vUv.y;
  float q = sqrt(s)*${k.toFixed(2)} - uTime*${speed.toFixed(2)};
  float n1 = ih_fbm2(vec2(a*7., q*1.3));
  float n2 = ih_fbm2(vec2(a*19.+4., q*3.1+2.));
  float streak = smoothstep(.38,.82, n1*.65 + n2*.55);
  // ragged edges that wander as the sheet falls
  float e = .16 + .14*ih_noise2(vec2(q*2., a*3.));
  float edge = smoothstep(0., e, a) * smoothstep(1., 1.-e, a);
  float al = edge * (.32 + .68*streak);
  // sheet tears into strands, then spray, near the bottom
  float tear = smoothstep(.35, .95, s);
  al *= 1. - tear*smoothstep(.35,.62, ih_fbm2(vec2(a*9., q*2.6)));
  al *= smoothstep(0., .03, s) * (1. - smoothstep(.6, .95, s));
  // lit from the upper left: left half of the sheet catches more sun
  vec3 col = mix(uWaterShade, uWaterLit, clamp(streak*.8 + (1.-a)*.35, 0., 1.));
  col = mix(col, uMistCol, tear*.5);
  gl_FragColor = vec4(col, al * ${alpha.toFixed(2)} * uOpacity);
}`;

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

export function buildWaterfall(lip: THREE.Vector3, out: THREE.Vector3, u: WaterUniforms) {
    const group = new THREE.Group();
    const side = new THREE.Vector3().crossVectors(out, new THREE.Vector3(0, 1, 0)).normalize();

    const path = (push: number) => (s: number) => {
        const d = s * FALL;
        // shoots slightly outward over the lip, then drops
        return lip.clone().add(out.clone().multiplyScalar((0.16 + push) * (1 - Math.exp(-d * 5)) + 0.02)).add(new THREE.Vector3(0, -d, 0));
    };
    const mk = (frag: string, geo: THREE.BufferGeometry, order: number) => {
        const m = new THREE.ShaderMaterial({ uniforms: u as unknown as Record<string, THREE.IUniform>, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(geo, m);
        mesh.renderOrder = order;
        group.add(mesh);
        return mesh;
    };
    // core sheet + a wider, fainter veil in front of it
    mk(fallFrag(1.25, 6.0, 0.95), ribbon(path(0), side, (s) => 0.15 + 0.12 * s, 90), 2);
    mk(fallFrag(1.55, 7.5, 0.4), ribbon(path(0.05), side, (s) => 0.22 + 0.22 * s, 90), 3);

    // a thin stream across the top that feeds the lip
    const src = new THREE.Vector3(lip.x - 1.15, 0, lip.z - 0.75);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = src.x + (lip.x - src.x) * t + Math.sin(t * 6) * 0.07;
        const z = src.z + (lip.z - src.z) * t + Math.sin(t * 4 + 1) * 0.06;
        pts.push(new THREE.Vector3(x, 0, z));
    }
    pts[pts.length - 1] = lip.clone();
    const curve = new THREE.CatmullRomCurve3(pts);
    const streamPath = (s: number) => {
        const p = curve.getPointAt(s);
        p.y = (s > 0.97 ? lip.y : topHeight(p.x, p.z)) + 0.018;
        return p;
    };
    const tan = curve.getTangentAt(0.5);
    const sideS = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
    const streamFrag = /* glsl */ `
uniform float uTime; uniform vec3 uWaterLit; uniform vec3 uWaterShade; uniform float uOpacity;
varying vec2 vUv;
${GLSL_NOISE}
void main(){
  float q = vUv.y*9. - uTime*.9;
  float n = ih_fbm2(vec2(vUv.x*5., q));
  float edge = smoothstep(0.,.35,vUv.x)*smoothstep(1.,.65,vUv.x);
  float al = edge*(.25+.6*smoothstep(.45,.8,n)) * smoothstep(0.,.15,vUv.y);
  gl_FragColor = vec4(mix(uWaterShade,uWaterLit,n), al*.8*uOpacity);
}`;
    mk(streamFrag, ribbon(streamPath, sideS, (s) => 0.07 + 0.05 * s, 60), 1);

    // falling droplets + mist puffs (GPU-animated points)
    group.add(dropPoints(lip, out, side, u));
    group.add(mistPoints(lip, out, u));
    return group;
}

const pointVert = (body: string) => /* glsl */ `
uniform float uTime; uniform float uPixel;
attribute vec4 aSeed; varying float vA; varying float vSeed;
${body}`;

function dropPoints(lip: THREE.Vector3, out: THREE.Vector3, side: THREE.Vector3, u: WaterUniforms) {
    const N = 140;
    const r = rng(3);
    const seeds = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) seeds[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    const m = new THREE.ShaderMaterial({
        uniforms: { ...(u as unknown as Record<string, THREE.IUniform>), uLip: { value: lip }, uOut: { value: out }, uSide: { value: side } },
        vertexShader: pointVert(/* glsl */ `
uniform vec3 uLip; uniform vec3 uOut; uniform vec3 uSide;
void main(){
  float life = fract(uTime*(.32+aSeed.x*.18) + aSeed.y);
  float d = life*life*${FALL.toFixed(1)};
  vec3 p = uLip + uOut*(.18 + .25*aSeed.z*life) + uSide*(aSeed.w-.5)*(.16 + .5*life) + vec3(life*.25, -d, 0.);
  vA = sin(3.1416*life) * (.35+.65*aSeed.z);
  vSeed = aSeed.x;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = (1.4 + 2.2*aSeed.w) * uPixel * (14. / -mv.z);
  gl_Position = projectionMatrix*mv;
}`),
        fragmentShader: /* glsl */ `
uniform vec3 uWaterLit; uniform float uOpacity; varying float vA; varying float vSeed;
void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,.0,d);
  gl_FragColor = vec4(uWaterLit, a*vA*.55*uOpacity); }`,
        transparent: true,
        depthWrite: false,
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = 4;
    return p;
}

function mistPoints(lip: THREE.Vector3, out: THREE.Vector3, u: WaterUniforms) {
    const N = 46;
    const r = rng(5);
    const seeds = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) seeds[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    const m = new THREE.ShaderMaterial({
        uniforms: { ...(u as unknown as Record<string, THREE.IUniform>), uLip: { value: lip }, uOut: { value: out } },
        vertexShader: pointVert(/* glsl */ `
uniform vec3 uLip; uniform vec3 uOut;
void main(){
  float life = fract(uTime*(.035+aSeed.x*.03) + aSeed.y);
  // billows out where the sheet breaks up, drifts downwind and sinks into the clouds
  vec3 base = uLip + uOut*.25 + vec3(0., -${(FALL * 0.62).toFixed(2)} - aSeed.z*1.4, 0.);
  vec3 p = base + vec3((aSeed.w-.4)*.9 + life*.9, -life*.35 + sin(uTime*.3+aSeed.x*6.)*.06, (aSeed.x-.5)*.8);
  vA = smoothstep(0.,.25,life)*smoothstep(1.,.55,life);
  vSeed = aSeed.w;
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_PointSize = (90. + 120.*aSeed.z) * (1.+life*.8) * uPixel * (1. / -mv.z);
  gl_Position = projectionMatrix*mv;
}`),
        fragmentShader: /* glsl */ `
uniform vec3 uMistCol; uniform float uOpacity; uniform float uTime; varying float vA; varying float vSeed;
${GLSL_NOISE}
void main(){ vec2 c = gl_PointCoord-.5; float d = length(c);
  float n = ih_fbm2(c*3. + vSeed*17. + uTime*.05);
  float a = smoothstep(.5,.05,d) * (.55+.45*n);
  gl_FragColor = vec4(uMistCol, a*vA*.22*uOpacity); }`,
        transparent: true,
        depthWrite: false,
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = 5;
    return p;
}
