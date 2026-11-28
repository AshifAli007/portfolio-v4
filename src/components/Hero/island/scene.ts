import * as THREE from "three";
import { buildBoulders, buildMossCushions, buildRockGeometry, makeRockMaterial, outlineR, topHeight } from "./rock";
import { buildTree, makeBarkMaterial, makeLeafDepthMaterial, makeLeafMaterial, treeUniforms, type TreeSpec } from "./trees";
import { buildWaterfall } from "./water";
import { buildClouds, buildCloudSea, buildMotes, buildSky } from "./atmosphere";

export type IslandTheme = "light" | "dark";

export interface IslandHandle {
    setTheme(t: IslandTheme): void;
    dispose(): void;
}

const ASSET = "/hero-island/";

/** sRGB value stored as-is (for custom shaders that write display colours). */
const raw = (hex: number) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);
/** sRGB value converted to linear (for lit materials / lights). */
const lin = (hex: number) => new THREE.Color(hex);

interface Palette {
    skyTop: number; skyMid: number; skyBottom: number;
    glowX: number; glowY: number; glowCol: number; glowAmt: number;
    sunPos: [number, number, number]; sunCol: number; sunI: number;
    hemiSky: number; hemiGround: number; hemiI: number;
    exposure: number;
    cloudLit: number; cloudShade: number;
    waterLit: number; waterShade: number; mist: number;
    mossTint: number; rockMist: number; rockMistAmt: number;
    leafGlow: [number, number, number];
    mote: number; moteAmt: number;
}

const PALETTES: Record<IslandTheme, Palette> = {
    light: {
        skyTop: 0xeae9e4, skyMid: 0xf1f0ec, skyBottom: 0xf5f8f7,
        glowX: 0.14, glowY: 0.95, glowCol: 0xfff9ec, glowAmt: 0.55,
        sunPos: [-6, 7.5, 5.5], sunCol: 0xfff0d8, sunI: 3.1,
        hemiSky: 0xf0f3f8, hemiGround: 0x8a8274, hemiI: 1.15,
        exposure: 1.0,
        cloudLit: 0xfcfcfa, cloudShade: 0xb4b3af,
        waterLit: 0xf6fafb, waterShade: 0x9db0b6, mist: 0xeeeeeb,
        mossTint: 0x6f7f34, rockMist: 0xedece8, rockMistAmt: 0.55,
        leafGlow: [0.09, 0.1, 0.015],
        mote: 0xb8a878, moteAmt: 0.45,
    },
    dark: {
        skyTop: 0x060707, skyMid: 0x0a0b0c, skyBottom: 0x0a0a0a,
        glowX: 0.8, glowY: 0.9, glowCol: 0x1c2b2d, glowAmt: 0.7,
        sunPos: [5, 8, 6], sunCol: 0xbcd2e6, sunI: 1.5,
        hemiSky: 0x24323c, hemiGround: 0x050505, hemiI: 0.6,
        exposure: 1.0,
        cloudLit: 0x2b3236, cloudShade: 0x0b0c0e,
        waterLit: 0xcfe6ea, waterShade: 0x34444a, mist: 0x283035,
        mossTint: 0x55703d, rockMist: 0x0c0e0f, rockMistAmt: 0.65,
        leafGlow: [0.0, 0.01, 0.01],
        mote: 0x89d3ce, moteAmt: 0.95,
    },
};

export async function createIsland(container: HTMLElement, theme: IslandTheme, reducedMotion: boolean): Promise<IslandHandle> {
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const maxDpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(maxDpr);
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s ease";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
    const target = new THREE.Vector3(0.15, -0.55, 0);

    // ---- textures
    const loader = new THREE.TextureLoader();
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const tex = async (name: string, srgb: boolean) => {
        const t = await loader.loadAsync(ASSET + name);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = aniso;
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        return t;
    };
    const [pale, paleN, ochre, ochreN, moss, mossN, bark, barkN, spray] = await Promise.all([
        tex("rock-pale.jpg", true),
        tex("rock-pale-nor.jpg", false),
        tex("rock-ochre.jpg", true),
        tex("rock-ochre-nor.jpg", false),
        tex("moss.jpg", true),
        tex("moss-nor.jpg", false),
        tex("bark.jpg", true),
        tex("bark-nor.jpg", false),
        tex("juniper-spray.png", true),
    ]);
    spray.wrapS = spray.wrapT = THREE.ClampToEdgeWrapping;

    // ---- shared uniforms
    const P0 = PALETTES[theme];
    const time = { value: 0 };
    const wind = { value: reducedMotion ? 0.25 : 1 };
    const atmo = {
        uTime: time,
        uSkyTop: { value: raw(P0.skyTop) },
        uSkyMid: { value: raw(P0.skyMid) },
        uSkyBottom: { value: raw(P0.skyBottom) },
        uGlowPos: { value: new THREE.Vector2(P0.glowX, P0.glowY) },
        uGlowCol: { value: raw(P0.glowCol) },
        uGlowAmt: { value: P0.glowAmt },
        uCloudLit: { value: raw(P0.cloudLit) },
        uCloudShade: { value: raw(P0.cloudShade) },
        uMote: { value: raw(P0.mote) },
        uMoteAmt: { value: P0.moteAmt },
        uPixel: { value: maxDpr },
        uAspect: { value: 1 },
    };
    const waterU = {
        uTime: time,
        uWaterLit: { value: raw(P0.waterLit) },
        uWaterShade: { value: raw(P0.waterShade) },
        uMistCol: { value: raw(P0.mist) },
        uOpacity: { value: 1 },
        uPixel: { value: maxDpr },
    };
    const rockU = {
        uMist: { value: raw(P0.rockMist) },
        uMistAmt: { value: P0.rockMistAmt },
        uMossTint: { value: lin(P0.mossTint) },
    };
    const leafShared = { uTranslucent: { value: new THREE.Color(...P0.leafGlow) } };

    // ---- lights
    const hemi = new THREE.HemisphereLight(lin(P0.hemiSky), lin(P0.hemiGround), P0.hemiI);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(lin(P0.sunCol), P0.sunI);
    sun.position.set(...P0.sunPos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -4.5; sc.right = 4.5; sc.top = 4.5; sc.bottom = -4.5; sc.near = 1; sc.far = 30;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 3;
    scene.add(sun, sun.target);

    // ---- sky + clouds
    scene.add(buildSky(atmo));
    scene.add(buildCloudSea(atmo));
    const clouds = buildClouds(atmo);
    scene.add(clouds);

    // ---- island
    const island = new THREE.Group();
    scene.add(island);
    const rockMat = makeRockMaterial({ pale, paleN, ochre, ochreN, moss, mossN }, rockU);
    const rock = new THREE.Mesh(buildRockGeometry(), rockMat);
    rock.castShadow = rock.receiveShadow = true;
    island.add(rock);
    const boulders = new THREE.Mesh(buildBoulders(), rockMat);
    boulders.castShadow = boulders.receiveShadow = true;
    island.add(boulders);

    const trees: TreeSpec[] = [
        { x: -1.7, z: -0.25, y: 0, h: 2.15, seed: 11 },
        { x: -0.05, z: -0.45, y: 0, h: 1.45, seed: 23 },
        { x: 1.85, z: -0.2, y: 0, h: 1.0, seed: 37 },
    ];
    const leafDepth = makeLeafDepthMaterial(spray);
    trees.forEach((t, i) => {
        t.y = topHeight(t.x, t.z) - 0.02;
        const u = treeUniforms(t, time, wind);
        const barkMat = makeBarkMaterial(bark, barkN, u, String(i));
        const leafMat = makeLeafMaterial(spray, u, String(i), leafShared);
        const built = buildTree(t, { leaf: leafMat, leafDepth }, 900);
        const trunk = new THREE.Mesh(built.barkGeo, barkMat);
        trunk.castShadow = trunk.receiveShadow = true;
        built.group.add(trunk, built.leafGeo);
        island.add(built.group);
    });

    island.add(buildMossCushions(trees, rockU));

    // ---- waterfall off the right-front rim
    const th = Math.atan2(0.55, 0.83);
    const R = outlineR(th) * 0.97;
    const lip = new THREE.Vector3(Math.cos(th) * R, 0, Math.sin(th) * R);
    lip.y = topHeight(lip.x, lip.z) - 0.02;
    const out = new THREE.Vector3(Math.cos(th), 0, Math.sin(th)).normalize();
    island.add(buildWaterfall(lip, out, waterU));

    scene.add(buildMotes(atmo));

    // ---- layout
    let W = 1, H = 1;
    const baseCam = new THREE.Vector3();
    const resize = () => {
        W = container.clientWidth || window.innerWidth;
        H = container.clientHeight || window.innerHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        atmo.uAspect.value = W / H;
        // fit the island (about 7.2 units wide incl. canopy) on narrow screens
        const fovV = THREE.MathUtils.degToRad(camera.fov);
        const halfW = 4.6;
        const distForWidth = halfW / (Math.tan(fovV / 2) * camera.aspect);
        const dist = Math.max(17, distForWidth);
        baseCam.set(0, 3.9 * (dist / 17), dist);
        camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // ---- pointer parallax
    const mouse = new THREE.Vector2();
    const ease = new THREE.Vector2();
    const onMove = (e: PointerEvent) => {
        mouse.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // ---- theme crossfade
    let from = { ...PALETTES[theme] };
    let to = PALETTES[theme];
    let mix = 1;
    const cA = new THREE.Color(), cB = new THREE.Color();
    const mixRaw = (a: number, b: number, k: number, out: THREE.Color) => out.copy(raw(a)).lerp(cB.copy(raw(b)), k);
    const mixLin = (a: number, b: number, k: number, out: THREE.Color) => out.copy(lin(a)).lerp(cA.copy(lin(b)), k);
    const applyPalette = (k: number) => {
        const a = from, b = to;
        const n = (x: number, y: number) => x + (y - x) * k;
        mixRaw(a.skyTop, b.skyTop, k, atmo.uSkyTop.value);
        mixRaw(a.skyMid, b.skyMid, k, atmo.uSkyMid.value);
        mixRaw(a.skyBottom, b.skyBottom, k, atmo.uSkyBottom.value);
        atmo.uGlowPos.value.set(n(a.glowX, b.glowX), n(a.glowY, b.glowY));
        mixRaw(a.glowCol, b.glowCol, k, atmo.uGlowCol.value);
        atmo.uGlowAmt.value = n(a.glowAmt, b.glowAmt);
        mixRaw(a.cloudLit, b.cloudLit, k, atmo.uCloudLit.value);
        mixRaw(a.cloudShade, b.cloudShade, k, atmo.uCloudShade.value);
        mixRaw(a.mote, b.mote, k, atmo.uMote.value);
        atmo.uMoteAmt.value = n(a.moteAmt, b.moteAmt);
        mixRaw(a.waterLit, b.waterLit, k, waterU.uWaterLit.value);
        mixRaw(a.waterShade, b.waterShade, k, waterU.uWaterShade.value);
        mixRaw(a.mist, b.mist, k, waterU.uMistCol.value);
        mixRaw(a.rockMist, b.rockMist, k, rockU.uMist.value);
        rockU.uMistAmt.value = n(a.rockMistAmt, b.rockMistAmt);
        mixLin(a.mossTint, b.mossTint, k, rockU.uMossTint.value);
        leafShared.uTranslucent.value.setRGB(n(a.leafGlow[0], b.leafGlow[0]), n(a.leafGlow[1], b.leafGlow[1]), n(a.leafGlow[2], b.leafGlow[2]), THREE.LinearSRGBColorSpace);
        mixLin(a.sunCol, b.sunCol, k, sun.color);
        sun.intensity = n(a.sunI, b.sunI);
        sun.position.set(n(a.sunPos[0], b.sunPos[0]), n(a.sunPos[1], b.sunPos[1]), n(a.sunPos[2], b.sunPos[2]));
        mixLin(a.hemiSky, b.hemiSky, k, hemi.color);
        mixLin(a.hemiGround, b.hemiGround, k, hemi.groundColor);
        hemi.intensity = n(a.hemiI, b.hemiI);
        renderer.toneMappingExposure = n(a.exposure, b.exposure);
    };
    applyPalette(1);

    // ---- loop
    const clock = new THREE.Clock();
    let visible = true;
    let raf = 0;
    let frozen: number | null = null; // debug: fixed time
    let t = 0;
    const frame = () => {
        const dt = Math.min(0.05, clock.getDelta());
        t = frozen ?? t + dt * (reducedMotion ? 0.25 : 1);
        time.value = t;
        if (mix < 1) {
            mix = Math.min(1, mix + dt / 0.9);
            applyPalette(mix * mix * (3 - 2 * mix));
        }
        // floating: slow bob + a little roll, never still
        island.position.y = Math.sin(t * 0.42) * 0.09;
        island.rotation.z = Math.sin(t * 0.31) * 0.012;
        island.rotation.y = -0.12 + Math.sin(t * 0.17) * 0.03;
        // camera drift + cursor parallax
        ease.lerp(mouse, reducedMotion ? 0 : 0.035);
        camera.position.set(baseCam.x + ease.x * 0.55 + Math.sin(t * 0.11) * 0.15, baseCam.y - ease.y * 0.3, baseCam.z);
        camera.lookAt(target);
        for (const c of clouds.children) {
            const m = c as THREE.Mesh;
            m.position.x = ((m.userData.x0 + t * m.userData.drift + 30) % 60) - 30;
            m.quaternion.copy(camera.quaternion);
        }
        renderer.render(scene, camera);
    };
    const loop = () => {
        raf = 0;
        if (!visible || document.hidden) return;
        frame();
        raf = requestAnimationFrame(loop);
    };
    const kick = () => {
        if (!raf && visible && !document.hidden) {
            clock.getDelta();
            raf = requestAnimationFrame(loop);
        }
    };
    const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        kick();
    });
    io.observe(container);
    document.addEventListener("visibilitychange", kick);

    // compile everything before revealing so the fade-in doesn't stutter
    await renderer.compileAsync(scene, camera);
    frame();
    canvas.style.opacity = "1";
    kick();

    // debug hook for frame-by-frame review (no effect on users)
    (window as unknown as Record<string, unknown>).__island = {
        setTime: (v: number | null) => {
            frozen = v;
            frame();
        },
        renderer,
    };

    return {
        setTheme(next) {
            if (PALETTES[next] === to && mix >= 1) return;
            // start from wherever the current blend is
            const cur = to;
            from = mix >= 1 ? { ...cur } : from;
            to = PALETTES[next];
            mix = 0;
            kick();
        },
        dispose() {
            cancelAnimationFrame(raf);
            io.disconnect();
            ro.disconnect();
            window.removeEventListener("pointermove", onMove);
            document.removeEventListener("visibilitychange", kick);
            scene.traverse((o) => {
                const m = o as THREE.Mesh;
                m.geometry?.dispose();
                const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
                mats.forEach((x) => x.dispose());
            });
            [pale, paleN, ochre, ochreN, moss, mossN, bark, barkN, spray].forEach((x) => x.dispose());
            renderer.dispose();
            canvas.remove();
            delete (window as unknown as Record<string, unknown>).__island;
        },
    };
}
