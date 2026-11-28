import * as THREE from "three";
import { rng, snoise } from "./noise";

/**
 * Wind-bent junipers. Trunk/branches/roots are tapered tubes; foliage is flat
 * "cloud pads" of instanced spray cards. Bark and foliage share windOffset()
 * so the canopy never detaches from its branches.
 */

export interface TreeSpec {
    x: number;
    z: number;
    y: number; // ground height
    h: number; // height
    seed: number;
}

export const WIND_GLSL = /* glsl */ `
uniform float uTime; uniform float uTreeH; uniform float uTreeX; uniform float uWind;
// gusts roll across the island from left to right
float ih_gust(){ float g = .5+.5*sin(uTime*.43 - uTreeX*.75); return g*g*g; }
vec3 windOffset(vec3 p){
  float h = clamp(p.y / uTreeH, 0., 1.6);
  float bend = h*h;
  float g = ih_gust();
  float sway = sin(uTime*.95 + uTreeX*.6)*.55 + sin(uTime*1.73 + uTreeX)*.25 + sin(uTime*3.1 + p.x*1.3)*.08;
  float dx = (sway*.6 + g*1.1) * bend * .055 * uTreeH * uWind;
  float dz = sin(uTime*1.21 + uTreeX*2.)*.35*bend*.03*uTreeH*uWind;
  return vec3(dx, -abs(dx)*.25*h, dz);
}`;

// ---------------------------------------------------------------- tubes

interface Limb {
    pts: THREE.Vector3[];
    r0: number;
    r1: number;
}

function tube(limb: Limb, seg: number, radial: number, seed: number, out: { pos: number[]; uv: number[]; idx: number[] }) {
    const curve = new THREE.CatmullRomCurve3(limb.pts, false, "centripetal");
    const frames = curve.computeFrenetFrames(seg, false);
    const len = curve.getLength();
    const base = out.pos.length / 3;
    for (let i = 0; i <= seg; i++) {
        const t = i / seg;
        const P = curve.getPointAt(t);
        const N = frames.normals[i], B = frames.binormals[i];
        const rr = limb.r0 + (limb.r1 - limb.r0) * Math.pow(t, 0.8);
        for (let j = 0; j <= radial; j++) {
            const a = (j / radial) * Math.PI * 2;
            // gnarl: twisted ridges + lumps
            const ridge = 1 + 0.22 * Math.sin(a * 3 + t * 11 + seed) + 0.14 * snoise(P.x * 7, P.y * 7 + a, P.z * 7 + seed);
            const r = rr * ridge;
            const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
            out.pos.push(P.x + N.x * cx + B.x * cy, P.y + N.y * cx + B.y * cy, P.z + N.z * cx + B.z * cy);
            out.uv.push((j / radial) * 1.5, (t * len) / 0.35);
        }
    }
    const row = radial + 1;
    for (let i = 0; i < seg; i++)
        for (let j = 0; j < radial; j++) {
            const a = base + i * row + j, b = a + row;
            out.idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
}

// ---------------------------------------------------------------- tree

interface Pad {
    c: THREE.Vector3;
    rx: number;
    ry: number;
    rz: number;
}

export function buildTree(spec: TreeSpec, mats: { leaf: THREE.Material; leafDepth: THREE.Material }, cardsPerUnit: number): {
    group: THREE.Group;
    barkGeo: THREE.BufferGeometry;
    leafGeo: THREE.InstancedMesh;
} {
    const r = rng(spec.seed);
    const H = spec.h;
    const j = (s: number) => (r() - 0.5) * s;
    const limbs: Limb[] = [];
    const pads: Pad[] = [];

    // main trunk: kinks left, then sweeps hard to the right (downwind = +x)
    const trunk = [
        new THREE.Vector3(0, -0.05 * H, 0),
        new THREE.Vector3(-0.06 * H + j(0.04 * H), 0.18 * H, j(0.05 * H)),
        new THREE.Vector3(-0.02 * H + j(0.05 * H), 0.4 * H, j(0.06 * H)),
        new THREE.Vector3(0.12 * H, 0.6 * H, j(0.06 * H)),
        new THREE.Vector3(0.32 * H, 0.76 * H, j(0.08 * H)),
        new THREE.Vector3(0.55 * H, 0.86 * H, j(0.06 * H)),
    ];
    limbs.push({ pts: trunk, r0: 0.058 * H, r1: 0.014 * H });
    const trunkCurve = new THREE.CatmullRomCurve3(trunk, false, "centripetal");
    pads.push({ c: trunk[5].clone().add(new THREE.Vector3(0.14 * H, 0.04 * H, 0)), rx: 0.42 * H, ry: 0.085 * H, rz: 0.22 * H });

    // branches off the upper trunk
    const nb = 4 + Math.floor(r() * 2);
    for (let i = 0; i < nb; i++) {
        const t = 0.42 + (i / nb) * 0.45 + j(0.06);
        const o = trunkCurve.getPointAt(Math.min(0.95, t));
        const left = i === 0 || (i === 2 && r() < 0.5);
        const dirX = left ? -0.6 - r() * 0.3 : 0.7 + r() * 0.4;
        const L = (left ? 0.22 : 0.3 + r() * 0.18) * H;
        const zSide = j(0.9);
        const p1 = o.clone().add(new THREE.Vector3(dirX * L * 0.45, (0.04 + r() * 0.08) * H, zSide * L * 0.4));
        const p2 = o.clone().add(new THREE.Vector3(dirX * L, (0.1 + r() * 0.1) * H, zSide * L * 0.7));
        limbs.push({ pts: [o, p1, p2], r0: 0.022 * H, r1: 0.006 * H });
        pads.push({
            c: p2.clone().add(new THREE.Vector3(dirX * 0.06 * H, 0.03 * H, 0)),
            rx: (left ? 0.17 : 0.24 + r() * 0.08) * H,
            ry: 0.07 * H,
            rz: (0.13 + r() * 0.05) * H,
        });
        // little twig stubs (dead juniper sticks) poking out
        if (r() < 0.7) {
            const q = p1.clone().add(new THREE.Vector3(dirX * 0.08 * H, -0.04 * H, j(0.1 * H)));
            limbs.push({ pts: [p1, p1.clone().lerp(q, 0.5).add(new THREE.Vector3(0, 0.01 * H, 0)), q], r0: 0.008 * H, r1: 0.002 * H });
        }
    }

    // exposed roots gripping the rock
    const nr = 5;
    for (let i = 0; i < nr; i++) {
        const a = (i / nr) * Math.PI * 2 + j(0.8);
        const L = (0.16 + r() * 0.14) * H;
        const d = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        limbs.push({
            pts: [
                new THREE.Vector3(0, 0.07 * H, 0),
                d.clone().multiplyScalar(L * 0.35).add(new THREE.Vector3(0, 0.015 * H, 0)),
                d.clone().multiplyScalar(L).add(new THREE.Vector3(0, -0.03 * H, 0)),
            ],
            r0: 0.03 * H,
            r1: 0.005 * H,
        });
    }

    const buf = { pos: [] as number[], uv: [] as number[], idx: [] as number[] };
    limbs.forEach((l, i) => tube(l, i === 0 ? 40 : 14, i === 0 ? 10 : 6, spec.seed + i, buf));
    const barkGeo = new THREE.BufferGeometry();
    barkGeo.setAttribute("position", new THREE.Float32BufferAttribute(buf.pos, 3));
    barkGeo.setAttribute("uv", new THREE.Float32BufferAttribute(buf.uv, 2));
    barkGeo.setIndex(buf.idx);
    barkGeo.computeVertexNormals();

    // ---- foliage cards
    let total = 0;
    const counts = pads.map((p) => {
        const n = Math.round(((p.rx * p.rz * cardsPerUnit) / (H * H)) * 14);
        total += n;
        return n;
    });
    const card = new THREE.PlaneGeometry(1, 1);
    card.translate(0, 0.5, 0); // pivot at the stem end
    const blobN = new Float32Array(total * 3);
    const rand = new Float32Array(total);
    const im = new THREE.InstancedMesh(card, mats.leaf, total);
    im.customDepthMaterial = mats.leafDepth;
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const col = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    let k = 0;
    pads.forEach((p, pi) => {
        const tufts = Array.from({ length: 3 + Math.floor(r() * 3) }, () => new THREE.Vector3(r() * 2 - 0.9, r() * 0.6 - 0.1, r() * 2 - 1).multiply(new THREE.Vector3(0.7, 1, 0.7)));
        for (let i = 0; i < counts[pi]; i++, k++) {
            const tc = tufts[i % tufts.length];
            // sample inside a flattened ellipsoid, biased to its upper surface and to +x (wind-swept)
            let ux, uy, uz;
            do {
                ux = r() * 2 - 1;
                uy = r() * 2 - 1;
                uz = r() * 2 - 1;
            } while (ux * ux + uy * uy + uz * uz > 1);
            uy = Math.abs(uy) * 0.9 - 0.25;
            ux = tc.x + ux * 0.5;
            uy = tc.y + uy * 0.8;
            uz = tc.z + uz * 0.5;
            const P = new THREE.Vector3(p.c.x + ux * p.rx, p.c.y + uy * p.ry, p.c.z + uz * p.rz);
            // growth direction: downwind with a little yaw jitter; card plane mostly flat
            const yaw = (r() - 0.5) * 0.9;
            const g = new THREE.Vector3(Math.cos(yaw), 0.05 + r() * 0.2, Math.sin(yaw)).normalize();
            const n0 = up.clone().add(new THREE.Vector3(uz * 0.3, 0, ux * 0.15)).add(new THREE.Vector3((r() - 0.5) * 0.6, 0, 1.1 * (r() - 0.25))).normalize();
            const xAxis = new THREE.Vector3().crossVectors(g, n0).normalize();
            const nAxis = new THREE.Vector3().crossVectors(xAxis, g).normalize();
            m4.makeBasis(xAxis, g, nAxis);
            q.setFromRotationMatrix(m4);
            const sz = (0.09 + r() * 0.08) * H * (1 - 0.25 * Math.abs(uy));
            s.set(sz * (0.6 + r() * 0.25), sz * 1.15, sz);
            P.sub(g.clone().multiplyScalar(sz * 0.4));
            m4.compose(P, q, s);
            im.setMatrixAt(k, m4);
            const bn = new THREE.Vector3(ux * 0.7, uy + 0.9, uz * 0.7).normalize();
            blobN.set([bn.x, bn.y, bn.z], k * 3);
            rand[k] = r();
            const v = 0.5 + r() * 0.3 + uy * 0.18;
            col.setRGB(v * (1.0 + r() * 0.15), v * 0.93, v * (0.5 + r() * 0.15));
            im.setColorAt(k, col);
        }
    });
    card.setAttribute("aBlobN", new THREE.InstancedBufferAttribute(blobN, 3));
    card.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = true;
    im.receiveShadow = true;
    im.frustumCulled = false;

    const group = new THREE.Group();
    group.position.set(spec.x, spec.y, spec.z);
    return { group, barkGeo, leafGeo: im };
}

export function treeUniforms(spec: TreeSpec, time: { value: number }, wind: { value: number }) {
    return { uTime: time, uWind: wind, uTreeH: { value: spec.h }, uTreeX: { value: spec.x } };
}

export function makeBarkMaterial(map: THREE.Texture, nmap: THREE.Texture, u: Record<string, { value: unknown }>, key: string) {
    const m = new THREE.MeshStandardMaterial({ map, normalMap: nmap, roughness: 0.92 });
    m.normalScale.set(0.9, 0.9);
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader
            .replace("#include <common>", `#include <common>\n${WIND_GLSL}`)
            .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += windOffset(transformed);");
        sh.fragmentShader = sh.fragmentShader.replace(
            "#include <map_fragment>",
            `#include <map_fragment>
            // weathered juniper: bleached silver-grey with warm brown in the grooves
            float bl = dot(diffuseColor.rgb, vec3(.299,.587,.114));
            diffuseColor.rgb = mix(vec3(.12,.09,.07), vec3(.55,.52,.47), smoothstep(.004,.09,bl));`,
        );
    };
    m.customProgramCacheKey = () => "bark-" + key;
    return m;
}

export function makeLeafMaterial(map: THREE.Texture, u: Record<string, { value: unknown }>, key: string, shared: { uTranslucent: { value: THREE.Color } }) {
    const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82, color: new THREE.Color(0.78, 0.76, 0.52) });
    m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u, shared);
        sh.vertexShader = sh.vertexShader
            .replace(
                "#include <common>",
                `#include <common>
                ${WIND_GLSL}
                attribute vec3 aBlobN; attribute float aRand; varying float vLift;`,
            )
            .replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalMatrix * aBlobN;")
            .replace(
                "#include <project_vertex>",
                `vec4 lp = instanceMatrix * vec4(transformed, 1.0);
                float g = ih_gust();
                // card flutter: tips shiver more than stems, faster in gusts
                float fl = sin(uTime*(3.4+aRand*2.) + aRand*6.283 + lp.x*3.) * (.6+.9*g);
                lp.xyz += vec3(.35, 1., .5) * fl * uv.y * .018 * uTreeH * uWind;
                lp.xyz += windOffset(lp.xyz);
                vLift = aBlobN.y;
                vec4 mvPosition = modelViewMatrix * lp;
                gl_Position = projectionMatrix * mvPosition;`,
            );
        sh.fragmentShader = sh.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform vec3 uTranslucent; varying float vLift;")
            .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= mix(.45, 1., smoothstep(-.2, .9, vLift));")
            .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal);")
            .replace(
                "#include <opaque_fragment>",
                `// soft sun glowing through the outer sprays
                outgoingLight += diffuseColor.rgb * uTranslucent * smoothstep(.2, 1., vLift);
                #include <opaque_fragment>`,
            );
    };
    m.customProgramCacheKey = () => "leaf-" + key;
    return m;
}

export function makeLeafDepthMaterial(map: THREE.Texture) {
    return new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.42 });
}
