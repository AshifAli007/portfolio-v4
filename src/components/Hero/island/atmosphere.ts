import * as THREE from "three";
import { GLSL_NOISE, rng } from "./noise";

/** Sky, cloud sea, cloud banks and floating motes. Colours here are display (sRGB) values. */

export interface AtmoUniforms {
    uTime: { value: number };
    uSkyTop: { value: THREE.Color };
    uSkyMid: { value: THREE.Color };
    uSkyBottom: { value: THREE.Color };
    uGlowPos: { value: THREE.Vector2 };
    uGlowCol: { value: THREE.Color };
    uGlowAmt: { value: number };
    uCloudLit: { value: THREE.Color };
    uCloudShade: { value: THREE.Color };
    uMote: { value: THREE.Color };
    uMoteAmt: { value: number };
    uPixel: { value: number };
    uAspect: { value: number };
}

export function buildSky(u: AtmoUniforms) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const m = new THREE.ShaderMaterial({
        uniforms: u as unknown as Record<string, THREE.IUniform>,
        vertexShader: `varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 1., 1.); }`,
        fragmentShader: /* glsl */ `
uniform vec3 uSkyTop, uSkyMid, uSkyBottom, uGlowCol; uniform vec2 uGlowPos; uniform float uGlowAmt, uAspect;
varying vec2 vUv;
void main(){
  vec3 c = mix(uSkyBottom, uSkyMid, smoothstep(.0,.45,vUv.y));
  c = mix(c, uSkyTop, smoothstep(.45,1.,vUv.y));
  vec2 d = (vUv-uGlowPos)*vec2(uAspect,1.);
  c = mix(c, uGlowCol, uGlowAmt*exp(-dot(d,d)*1.6));
  // dither against banding on big soft gradients
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor = vec4(c,1.);
}`,
        depthWrite: false,
        depthTest: false,
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = -100;
    return mesh;
}

const cloudFrag = /* glsl */ `
uniform float uTime; uniform vec3 uCloudLit, uCloudShade, uSkyMid; uniform float uSeed, uFar, uAlpha, uDrift;
varying vec2 vUv;
${GLSL_NOISE}
void main(){
  vec2 p = vUv - .5;
  vec2 q = vec2(vUv.x*2.2 + uSeed + uTime*uDrift, vUv.y*1.5 + uSeed*.7);
  vec2 w = vec2(ih_fbm2(q*1.6 + uTime*.015), ih_fbm2(q*1.6 + 5.2 - uTime*.01));
  float n = ih_fbm2(q + .7*w);
  float body = 1. - length(p*vec2(2.0, 2.9))*1.3;
  body += .25*smoothstep(.0,-.3,p.y); // fuller, flatter base
  float d = body + (n-.5)*1.25;
  float a = smoothstep(0., .5, d);
  float light = clamp(.12 + vUv.y*.95 + (n-.5)*1.7, 0., 1.);
  vec3 col = mix(uCloudShade, uCloudLit, light);
  col = mix(col, uSkyMid, uFar);
  gl_FragColor = vec4(col, a*uAlpha);
}`;

export interface CloudBank {
    mesh: THREE.Mesh;
}

export function buildClouds(u: AtmoUniforms) {
    const group = new THREE.Group();
    const r = rng(21);
    const geo = new THREE.PlaneGeometry(1, 1);
    const vert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
    // [x, y, z, w, h, far]: back layers, mid band around the tip, a few close foreground wisps
    const banks: number[][] = [];
    for (let i = 0; i < 9; i++) banks.push([-26 + i * 6.5 + (r() - 0.5) * 3, -5.4 + r() * 0.6, -14 - r() * 6, 14 + r() * 8, 4 + r() * 1.5, 0.45]);
    for (let i = 0; i < 9; i++) banks.push([-16 + i * 4 + (r() - 0.5) * 2, -4.3 + r() * 0.5, -5 - r() * 3, 9 + r() * 5, 3.2 + r() * 1.2, 0.2]);
    for (let i = 0; i < 7; i++) banks.push([-11 + i * 3.7 + (r() - 0.5) * 2, -4.4 + r() * 0.6, 1.2 + r() * 2.2, 7 + r() * 4, 2.8 + r(), 0.0]);
    banks.push([0.6, -3.55, 1.0, 4.5, 1.8, 0.0]); // wraps the tip of the island
    banks.push([2.2, -3.75, 0.3, 4, 1.7, 0.0]); // swallows the bottom of the waterfall
    for (const [x, y, z, w, h, far] of banks) {
        const m = new THREE.ShaderMaterial({
            uniforms: {
                uTime: u.uTime,
                uCloudLit: u.uCloudLit,
                uCloudShade: u.uCloudShade,
                uSkyMid: u.uSkyMid,
                uSeed: { value: r() * 40 },
                uFar: { value: far },
                uAlpha: { value: 0.92 },
                uDrift: { value: 0.006 + r() * 0.008 },
            },
            vertexShader: vert,
            fragmentShader: cloudFrag,
            transparent: true,
            depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, m);
        mesh.position.set(x, y, z);
        mesh.scale.set(w, h, 1);
        mesh.userData.drift = 0.03 + r() * 0.05;
        mesh.userData.x0 = x;
        group.add(mesh);
    }
    return group;
}

export function buildCloudSea(u: AtmoUniforms) {
    const m = new THREE.ShaderMaterial({
        uniforms: u as unknown as Record<string, THREE.IUniform>,
        vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: /* glsl */ `
uniform float uTime; uniform vec3 uCloudLit, uCloudShade, uSkyMid;
varying vec3 vW;
${GLSL_NOISE}
void main(){
  vec2 q = vW.xz*vec2(.09,.16) + vec2(uTime*.01, 0.);
  vec2 w = vec2(ih_fbm2(q*1.3 + uTime*.006), ih_fbm2(q*1.3+7.1));
  float n = ih_fbm2(q + .8*w);
  float a = smoothstep(.3,.62,n);
  vec3 col = mix(uCloudShade, uCloudLit, smoothstep(.35,.85,n));
  float dist = length(vW.xz - cameraPosition.xz);
  col = mix(col, uSkyMid, smoothstep(10., 40., dist));
  a *= smoothstep(60., 30., dist);
  gl_FragColor = vec4(col, a*.95);
}`,
        transparent: true,
        depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, -4.2, -20);
    mesh.renderOrder = -10;
    return mesh;
}

export function buildMotes(u: AtmoUniforms) {
    const N = 170;
    const r = rng(77);
    const seeds = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) seeds[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    const m = new THREE.ShaderMaterial({
        uniforms: u as unknown as Record<string, THREE.IUniform>,
        vertexShader: /* glsl */ `
uniform float uTime; uniform float uPixel; attribute vec4 aSeed; varying float vA;
void main(){
  float sp = .12 + aSeed.w*.22;
  float x = mod(aSeed.x*18. + uTime*sp, 18.) - 9.;
  float y = -3. + aSeed.y*6.5 + sin(uTime*.4 + aSeed.z*20.)*.25;
  float z = -3. + aSeed.z*6.5 + cos(uTime*.3 + aSeed.x*20.)*.2;
  vec4 mv = modelViewMatrix*vec4(x,y,z,1.);
  vA = smoothstep(9.,6.,abs(x)) * (.4+.6*sin(uTime*(.7+aSeed.w) + aSeed.y*30.)*.5+.3);
  gl_PointSize = (1.2 + aSeed.w*2.2) * uPixel * (12. / -mv.z);
  gl_Position = projectionMatrix*mv;
}`,
        fragmentShader: `uniform vec3 uMote; uniform float uMoteAmt; varying float vA;
void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(uMote, smoothstep(.5,0.,d)*vA*uMoteAmt); }`,
        transparent: true,
        depthWrite: false,
    });
    const p = new THREE.Points(g, m);
    p.frustumCulled = false;
    p.renderOrder = 10;
    return p;
}
