import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { fbm, hash1, rng, snoise, GLSL_NOISE } from "./noise";

/**
 * The floating rock: an inverted, layered limestone cone with a mossy top.
 * Built on the CPU as one closed grid (top cap rings + side rows + tip), so
 * object space == island space and the shader can work in object space
 * (the island bobs, textures must not swim).
 */

export const RX = 3.0; // top half-width (x)
export const RZ = 1.75; // top half-depth (z)
export const DEPTH = 3.5; // rim to tip

const ellipseR = (th: number) => 1 / Math.sqrt((Math.cos(th) / RX) ** 2 + (Math.sin(th) / RZ) ** 2);

/** Top outline radius at angle th (world units). */
export function outlineR(th: number) {
    const c = Math.cos(th), s = Math.sin(th);
    return ellipseR(th) * (1 + 0.09 * fbm(c * 1.2, s * 1.2, 0.5, 3) + 0.035 * snoise(c * 4, s * 4, 2));
}

const smooth = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};

/** Height of the mossy top surface at (x, z). */
export function topHeight(x: number, z: number) {
    const th = Math.atan2(z, x);
    const r = Math.hypot(x, z) / outlineR(th);
    return (
        0.05 +
        0.13 * fbm(x * 0.55, z * 0.55, 3.3, 3) +
        0.045 * fbm(x * 2.1, z * 2.1, 7.1, 3) +
        0.16 * (1 - r * r) -
        0.2 * smooth(0.78, 1.02, r) +
        0.08 * (x < -0.5 ? smooth(-0.5, -2.2, x) : 0) // left side a touch higher, like the reference
    );
}

interface Layer {
    d0: number;
    d1: number;
    lip: number;
    k: number; // blocks per radian
    ph: number;
    amp: number;
}

function makeLayers(): Layer[] {
    const r = rng(42);
    const out: Layer[] = [];
    let d = 0.0;
    let i = 0;
    while (d < DEPTH) {
        const th = (i < 2 ? 0.22 : 0.34) + r() * (i < 2 ? 0.16 : 0.42);
        out.push({ d0: d, d1: Math.min(DEPTH, d + th), lip: i === 0 ? 0.005 : (r() < 0.45 ? 0.05 : 0.012) + r() * 0.03, k: 2.2 + r() * 2.6, ph: r() * 10, amp: 0.07 + r() * 0.11 });
        d += th;
        i++;
    }
    return out;
}

/** Width factor of the cone at depth d (1 at the rim, 0 at the tip). */
const profile = (d: number) => {
    const u = Math.min(1, d / DEPTH);
    return Math.pow(Math.max(0, 1 - Math.pow(u, 1.45)), 1.15);
};

/** Blocky angular offset: piecewise-constant per block with short smooth joints. */
function blocks(th: number, L: Layer, salt: number) {
    const c = (th + Math.PI) * L.k + L.ph;
    const cell = Math.floor(c);
    const f = c - cell;
    const a = hash1(cell + salt * 97.0);
    const b = hash1(cell + 1 + salt * 97.0);
    return (a + (b - a) * smooth(0.82, 1, f) - 0.5) * 2 * L.amp;
}

export function buildRockGeometry() {
    const NA = 240; // around
    const NT = 26; // top cap rings
    const ND = 170; // side rows
    const layers = makeLayers();
    const R = new Float32Array(NA);
    const yRim = new Float32Array(NA);
    for (let a = 0; a < NA; a++) {
        const th = (a / NA) * Math.PI * 2;
        R[a] = outlineR(th);
        yRim[a] = topHeight(Math.cos(th) * R[a], Math.sin(th) * R[a]);
    }

    const pos: number[] = [];
    // centre vertex
    pos.push(0, topHeight(0, 0), 0);
    // top rings
    for (let j = 1; j <= NT; j++) {
        const r = j / NT;
        for (let a = 0; a < NA; a++) {
            const th = (a / NA) * Math.PI * 2;
            const x = Math.cos(th) * R[a] * r;
            const z = Math.sin(th) * R[a] * r;
            pos.push(x, topHeight(x, z), z);
        }
    }
    // side rows
    for (let j = 1; j <= ND; j++) {
        const d = Math.pow(j / ND, 1.08) * DEPTH * 0.985;
        let li = layers.findIndex((L) => d >= L.d0 && d < L.d1);
        if (li < 0) li = layers.length - 1;
        const L = layers[li];
        const Ln = layers[Math.min(layers.length - 1, li + 1)];
        const f = (d - L.d0) / Math.max(1e-4, L.d1 - L.d0);
        const u = d / DEPTH;
        const cx = 0.32 * Math.pow(u, 1.7);
        const cz = 0.28 * Math.pow(u, 1.7);
        for (let a = 0; a < NA; a++) {
            const th = (a / NA) * Math.PI * 2;
            const bTop = blocks(th, L, li);
            const bBot = blocks(th, Ln, li + 1);
            // top of the layer sticks out (lip), face slopes back under it
            const wTop = profile(L.d0) * (1 + L.lip + bTop);
            const wBot = profile(L.d1) * (1 + bTop * 0.55 + bBot * 0.15);
            let w = wTop + (wBot - wTop) * Math.pow(f, 0.6);
            // rounded shoulder for the first few cm under the moss
            if (d < 0.18) w *= 1 - 0.06 * (1 - d / 0.18);
            const c = Math.cos(th), s = Math.sin(th);
            let x = cx + c * R[a] * w;
            let z = cz + s * R[a] * w;
            let y = yRim[a] - d - 0.02;
            // weathered detail along the outward direction
            const n = 0.16 * fbm(x * 1.0, y * 0.8, z * 1.0, 3) + 0.012 * snoise(x * 4.5, y * 4.5, z * 4.5);
            const k = Math.max(0.15, profile(d));
            x += c * n * k;
            z += s * n * k;
            y += 0.025 * snoise(x * 3, y * 3, z * 3);
            pos.push(x, y, z);
        }
    }
    // tip
    pos.push(0.32 * 0.97, yRim[0] - DEPTH * 0.995, 0.28 * 0.97);

    const idx: number[] = [];
    const ring = (j: number) => 1 + (j - 1) * NA; // first index of ring j (1-based, top rings then side rows)
    for (let a = 0; a < NA; a++) idx.push(0, ring(1) + ((a + 1) % NA), ring(1) + a);
    const rings = NT + ND;
    for (let j = 1; j < rings; j++) {
        const r0 = ring(j), r1 = ring(j + 1);
        for (let a = 0; a < NA; a++) {
            const a1 = (a + 1) % NA;
            idx.push(r0 + a, r0 + a1, r1 + a);
            idx.push(r0 + a1, r1 + a1, r1 + a);
        }
    }
    const tip = pos.length / 3 - 1;
    const last = ring(rings);
    for (let a = 0; a < NA; a++) idx.push(last + a, last + ((a + 1) % NA), tip);

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
}

/** A few half-buried boulders on top, baked into island space. */
export function buildBoulders() {
    const r = rng(9);
    const spots: [number, number, number, number][] = [
        [0.15, 0.75, 0.42, 0.26], // big front boulder (reference: centre-front)
        [-0.85, 1.0, 0.24, 0.15],
        [1.35, 0.85, 0.2, 0.13],
        [-2.2, 0.35, 0.22, 0.16],
        [0.95, -0.9, 0.26, 0.16],
    ];
    const parts: THREE.BufferGeometry[] = [];
    for (const [x, z, sx, sy] of spots) {
        const ico = new THREE.IcosahedronGeometry(1, 4);
        ico.deleteAttribute("uv");
        ico.deleteAttribute("normal");
        const g = mergeVertices(ico);
        const p = g.attributes.position as THREE.BufferAttribute;
        const seed = r() * 10;
        for (let i = 0; i < p.count; i++) {
            const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
            const n = 1 + 0.22 * fbm(vx * 1.3 + seed, vy * 1.3, vz * 1.3, 3) + 0.05 * snoise(vx * 5, vy * 5 + seed, vz * 5);
            // flatten the top a little, like a weathered slab
            const flat = vy > 0.35 ? 0.35 + (vy - 0.35) * 0.45 : vy;
            p.setXYZ(i, vx * n, flat * n, vz * n);
        }
        const m = new THREE.Matrix4().compose(
            new THREE.Vector3(x, topHeight(x, z) + sy * 0.25, z),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 0.3, r() * 6.28, r() * 0.3)),
            new THREE.Vector3(sx, sy, sx * (0.75 + r() * 0.4)),
        );
        g.applyMatrix4(m);
        parts.push(g);
    }
    return mergeSimple(parts);
}

function mergeSimple(parts: THREE.BufferGeometry[]) {
    const pos: number[] = [];
    const nor: number[] = [];
    const idx: number[] = [];
    let base = 0;
    for (const g of parts) {
        g.computeVertexNormals();
        const p = g.attributes.position.array as ArrayLike<number>;
        const n = g.attributes.normal.array as ArrayLike<number>;
        for (let i = 0; i < p.length; i++) {
            pos.push(p[i]);
            nor.push(n[i]);
        }
        const ii = g.index!.array;
        for (let i = 0; i < ii.length; i++) idx.push(ii[i] + base);
        base += p.length / 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
}

export interface RockTextures {
    pale: THREE.Texture;
    paleN: THREE.Texture;
    ochre: THREE.Texture;
    ochreN: THREE.Texture;
    moss: THREE.Texture;
    mossN: THREE.Texture;
}

export interface RockUniforms {
    uMist: { value: THREE.Color };
    uMistAmt: { value: number };
    uMossTint: { value: THREE.Color };
}

/** Triplanar limestone + ochre strata + lichen + moss, in object space. */
export function makeRockMaterial(t: RockTextures, shared: RockUniforms) {
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, {
            tPale: { value: t.pale },
            tPaleN: { value: t.paleN },
            tOchre: { value: t.ochre },
            tOchreN: { value: t.ochreN },
            tMoss: { value: t.moss },
            tMossN: { value: t.mossN },
            ...shared,
        });
        sh.vertexShader = sh.vertexShader
            .replace(
                "#include <common>",
                `#include <common>
                varying vec3 vOPos; varying vec3 vONorm; varying vec3 vNM0; varying vec3 vNM1; varying vec3 vNM2;`,
            )
            .replace(
                "#include <begin_vertex>",
                `#include <begin_vertex>
                vOPos = position; vONorm = normal;
                vNM0 = normalMatrix[0]; vNM1 = normalMatrix[1]; vNM2 = normalMatrix[2];`,
            );
        sh.fragmentShader = sh.fragmentShader
            .replace(
                "#include <common>",
                `#include <common>
                uniform sampler2D tPale, tPaleN, tOchre, tOchreN, tMoss, tMossN;
                uniform vec3 uMist; uniform float uMistAmt; uniform vec3 uMossTint;
                varying vec3 vOPos; varying vec3 vONorm; varying vec3 vNM0; varying vec3 vNM1; varying vec3 vNM2;
                ${GLSL_NOISE}
                // side projections rotated 90deg so the pale texture's vertical cracks read as horizontal strata
                vec3 triRot(sampler2D t, vec3 p, vec3 w){
                  return texture2D(t, p.yz).rgb*w.x + texture2D(t, p.xz).rgb*w.y + texture2D(t, p.yx).rgb*w.z; }
                vec3 tri(sampler2D t, vec3 p, vec3 w){
                  return texture2D(t, p.zy).rgb*w.x + texture2D(t, p.xz).rgb*w.y + texture2D(t, p.xy).rgb*w.z; }
                // whiteout-blended triplanar normal (object space)
                vec3 triN(sampler2D t, vec3 p, vec3 w, vec3 n, bool rot){
                  vec2 ux = rot ? p.yz : p.zy; vec2 uz = rot ? p.yx : p.xy;
                  vec3 tx = texture2D(t, ux).xyz*2.-1.; vec3 ty = texture2D(t, p.xz).xyz*2.-1.; vec3 tz = texture2D(t, uz).xyz*2.-1.;
                  if (rot) { tx.xy = tx.yx; tz.xy = tz.yx; }
                  tx = vec3(tx.xy + n.zy, abs(tx.z)*n.x);
                  ty = vec3(ty.xy + n.xz, abs(ty.z)*n.y);
                  tz = vec3(tz.xy + n.xy, abs(tz.z)*n.z);
                  return normalize(tx.zyx*w.x + ty.xzy*w.y + tz.xyz*w.z);
                }
                float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }`,
            )
            .replace(
                "#include <map_fragment>",
                `vec3 on = normalize(vONorm);
                vec3 tw = pow(abs(on), vec3(4.)); tw /= (tw.x+tw.y+tw.z);
                vec3 op = vOPos;
                float wn = ih_fbm(op*1.6);
                // pale grey limestone, cooled and partly desaturated
                vec3 pale = triRot(tPale, op*.42 + vec3(.3,.1,.7), tw);
                pale = mix(vec3(lum(pale)), pale, .2) * vec3(.93,.95,.98) * 1.45;
                // big-scale tonal variation between blocks
                pale *= .86 + .28*ih_noise(op*vec3(1.3,3.5,1.3));
                // ochre sediment bands in the upper-middle strata
                vec3 ochre = tri(tOchre, op*.55, tw) * vec3(1.15,.98,.78);
                float band = smoothstep(.5,.8, sin(op.y*6.5 + wn*3.2)*.5+.5);
                float ochreMask = band * smoothstep(.48,.7, ih_noise(op*vec3(1.1,3.8,1.1)))
                                * smoothstep(-2.6,-.6, op.y) * (1.-smoothstep(-.35,-.05, op.y));
                vec3 rock = mix(pale, ochre*1.25, clamp(ochreMask,0.,1.)*.75);
                // orange/yellow lichen specks
                float lich = smoothstep(.66,.74, ih_noise(op*13.)) * smoothstep(.45,.65, ih_noise(op*2.7+5.));
                rock = mix(rock, vec3(.78,.6,.27), lich*.7);
                // moss on up-facing surfaces + creeping down just under the rim
                float mossMask = smoothstep(.42,.78, on.y + (wn-.5)*.55);
                float drip = smoothstep(-.42,.02, op.y + (wn-.5)*.5) * smoothstep(-.6,.2, on.y);
                // ledges keep moss only in patches; the top keeps bare rock showing through
                float patchy = smoothstep(.4,.62, ih_noise(op*vec3(1.4,2.,1.4)));
                mossMask *= mix(patchy, 1., smoothstep(-.45,-.15, op.y));
                mossMask *= mix(1., smoothstep(.28,.5, ih_fbm(op*1.1+3.)), smoothstep(.85,.98,on.y)*.85);
                mossMask = clamp(max(mossMask, drip*.9*smoothstep(.35,.6,ih_noise(op*3.))), 0., 1.);
                float mtex = lum(tri(tMoss, op*.75, tw));
                float clump = ih_fbm(op*5.5);
                vec3 moss = mix(uMossTint*vec3(.32,.36,.3), uMossTint, smoothstep(.15,.75, mtex*.8 + clump*.55));
                moss = mix(moss, moss*vec3(1.2,1.08,.55), smoothstep(.5,.8, ih_noise(op*2.3))*.8); // sun-bleached tufts
                moss = mix(moss, moss*vec3(.75,.85,1.), smoothstep(.55,.85, ih_noise(op*1.7+9.))*.6); // older, darker cushions
                vec3 col = mix(rock, moss, mossMask);
                // cavity darkening in crevices (from low-frequency noise), darker underside
                col *= .84 + .16*smoothstep(.25,.6, ih_noise(op*vec3(2.,7.,2.)));
                col *= mix(.8, 1., smoothstep(-3.3,-1.,op.y));
                diffuseColor.rgb = col;`,
            )
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(.86, 1., mossMask);")
            .replace(
                "#include <normal_fragment_maps>",
                `vec3 nRock = triN(tPaleN, op*.42 + vec3(.3,.1,.7), tw, on, true);
                vec3 nMoss = triN(tMossN, op*.75, tw, on, false);
                vec3 nObj = normalize(mix(nRock, nMoss, mossMask));
                nObj = normalize(mix(on, nObj, .6));
                normal = normalize(mat3(vNM0, vNM1, vNM2) * nObj);`,
            )
            .replace(
                "#include <fog_fragment>",
                `#include <fog_fragment>
                // tip dissolves into the cloud mist
                float mist = smoothstep(-1.7,-3.5, vOPos.y) * uMistAmt;
                gl_FragColor.rgb = mix(gl_FragColor.rgb, uMist, mist);`,
            );
    };
    return m;
}

/** Moss cushions: lumpy flattened blobs scattered over the top, denser at the rim and around roots. */
export function buildMossCushions(avoid: { x: number; z: number }[], uniforms: RockUniforms) {
    const r = rng(101);
    const ico = new THREE.IcosahedronGeometry(1, 3);
    ico.deleteAttribute("uv");
    ico.deleteAttribute("normal");
    const g = mergeVertices(ico);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const n = 1 + 0.28 * fbm(x * 1.8, y * 1.8, z * 1.8, 3) + 0.1 * snoise(x * 6, y * 6, z * 6);
        p.setXYZ(i, x * n, (y > 0 ? y * 0.38 : y * 0.15) * n, z * n);
    }
    g.computeVertexNormals();
    const N = 900;
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    mat.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uMossTint: uniforms.uMossTint });
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", "#include <common>\nvarying vec3 vLP; varying float vLY;")
            .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLP = position + instanceMatrix[3].xyz*3.; vLY = position.y;");
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", `#include <common>\nuniform vec3 uMossTint; varying vec3 vLP; varying float vLY;\n${GLSL_NOISE}`)
            .replace(
                "#include <color_fragment>",
                `#include <color_fragment>
                float mn = ih_fbm(vLP*6.);
                float fine = ih_noise(vLP*28.);
                diffuseColor.rgb *= uMossTint * (.4 + .75*mn) * (.75 + .4*fine) * mix(.55, 1., smoothstep(-.1, .35, vLY));`,
            );
    };
    const im = new THREE.InstancedMesh(g, mat, N);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    let k = 0;
    let guard = 0;
    while (k < N && guard++ < 20000) {
        const th = r() * Math.PI * 2;
        // bias toward the rim
        const rr = Math.pow(r(), 0.45) * 0.97;
        const R = outlineR(th);
        const x = Math.cos(th) * R * rr, z = Math.sin(th) * R * rr;
        const nearTree = avoid.some((a) => Math.hypot(a.x - x, a.z - z) < 0.12);
        if (nearTree) continue;
        const nearRoot = avoid.some((a) => Math.hypot(a.x - x, a.z - z) < 0.5);
        if (rr < 0.6 && !nearRoot && r() < 0.55) continue;
        const s = (0.035 + Math.pow(r(), 3) * 0.13) * (rr > 0.9 ? 1.2 : 1);
        q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3));
        m4.compose(new THREE.Vector3(x, topHeight(x, z) - s * 0.18, z), q, new THREE.Vector3(s * (1 + r() * 0.6), s, s * (1 + r() * 0.4)));
        im.setMatrixAt(k, m4);
        const v = 0.6 + r() * 0.5;
        col.setRGB(v * (0.9 + r() * 0.3), v, v * (0.8 + r() * 0.3));
        im.setColorAt(k, col);
        k++;
    }
    im.count = k;
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
}
