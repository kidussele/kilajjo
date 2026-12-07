import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useApp } from '../context/AppContext';

const DARK_BG = new THREE.Color('#080E1A');
const LIGHT_BG = new THREE.Color('#EDF2F9');
const DARK_GRID = new THREE.Color('#18B981');
const DARK_ACCENT = new THREE.Color('#4C8DFF');
const LIGHT_GRID = new THREE.Color('#006C49');
const LIGHT_ACCENT = new THREE.Color('#005AC3');

// Pre-allocated scratch math objects (zero per-frame GC)
const _vec3 = new THREE.Vector3();
const _scale = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _targetBg = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return isSoft;
  } catch {
    return true;
  }
}

const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vElevation;
  varying vec2 vUv;
  varying float vDist;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float t = uTime * 0.42;
    float waveA = sin(pos.x * 0.22 + t) * cos(pos.y * 0.18 - t * 0.7) * 1.45;
    float waveB = sin(pos.x * 0.48 - t * 1.2 + pos.y * 0.26) * 0.55;
    float ridge = (noise(pos.xy * 0.16 + vec2(t * 0.25, -t * 0.18)) - 0.5) * 2.2;

    // Subtle pointer ripple across market topology
    vec2 pointerWorld = uPointer * vec2(18.0, 14.0);
    float dPtr = length(pos.xy - pointerWorld);
    float ripple = sin(dPtr * 0.65 - uTime * 2.2) * exp(-dPtr * 0.11) * 0.9;

    float elev = waveA + waveB + ridge + ripple;
    pos.z += elev;

    vElevation = elev;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDist = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uThemeMix;
  varying float vElevation;
  varying vec2 vUv;
  varying float vDist;

  void main() {
    // Crisp algorithmic lattice lines
    vec2 grid = abs(fract(vUv * vec2(34.0, 26.0) - 0.5) - 0.5) / fwidth(vUv * vec2(34.0, 26.0));
    float line = min(grid.x, grid.y);
    float gridMask = 1.0 - min(line, 1.0);

    // Elevation contour bands
    float contour = abs(fract(vElevation * 1.35) - 0.5);
    float contourLine = smoothstep(0.08, 0.0, contour);

    float hNorm = clamp((vElevation + 2.2) / 4.8, 0.0, 1.0);
    vec3 col = mix(uSecondaryColor, uPrimaryColor, hNorm);

    // Depth & edge fade so horizon dissolves cleanly into fog
    float radial = smoothstep(0.55, 0.12, length(vUv - 0.5));
    float distFade = smoothstep(64.0, 14.0, vDist);

    float baseAlpha = mix(0.24, 0.16, uThemeMix);
    float alpha = (gridMask * 0.42 + contourLine * 0.34 + 0.04) * radial * distFade * (0.65 + hNorm * 0.65);
    alpha = clamp(alpha * (baseAlpha / 0.22), 0.0, 0.72);

    gl_FragColor = vec4(col, alpha);
  }
`;

export const Background3D: React.FC = () => {
  const { state } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<'dark' | 'light'>(state.theme);

  useEffect(() => {
    themeRef.current = state.theme;
  }, [state.theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftGl = detectSoftwareWebGL();
    const disposables: { dispose: () => void }[] = [];

    // Scene, camera, fog
    const scene = new THREE.Scene();
    const initialDark = themeRef.current === 'dark';
    scene.background = (initialDark ? DARK_BG : LIGHT_BG).clone();
    const fog = new THREE.FogExp2(initialDark ? DARK_BG.getHex() : LIGHT_BG.getHex(), 0.022);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      52,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.5,
      120
    );
    camera.position.set(0, 4.2, 22);
    camera.lookAt(1.5, -1.5, -6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(isSoftGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Environment reflections for metallic & glass core
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();
    disposables.push(envRT);

    // Lighting rig (warm key + cool fill + emerald rim)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0b1220, initialDark ? 0.9 : 1.4);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.1);
    keyLight.position.set(12, 18, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x18b981, 2.4);
    rimLight.position.set(-14, 8, -10);
    scene.add(rimLight);

    const coreGlowLight = new THREE.PointLight(0x4c8dff, 18, 34, 1.5);
    coreGlowLight.position.set(8.5, 1.5, -9.5);
    scene.add(coreGlowLight);

    // 1. Procedural Market-Depth Liquidity Terrain (ShaderMaterial)
    const segX = isSoftGl ? 56 : 112;
    const segY = isSoftGl ? 42 : 84;
    const terrainGeo = new THREE.PlaneGeometry(78, 56, segX, segY);
    const terrainUniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPrimaryColor: { value: (initialDark ? DARK_GRID : LIGHT_GRID).clone() },
      uSecondaryColor: { value: (initialDark ? DARK_ACCENT : LIGHT_ACCENT).clone() },
      uThemeMix: { value: initialDark ? 0.0 : 1.0 },
    };
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: terrainUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.rotation.x = -Math.PI * 0.48;
    terrainMesh.position.set(0, -6.4, -10);
    scene.add(terrainMesh);
    disposables.push(terrainGeo, terrainMat);

    // 2. Multi-Part Institutional Gyroscope / Liquidity Core Group
    const coreGroup = new THREE.Group();
    coreGroup.position.set(9.2, 1.4, -11.5);
    scene.add(coreGroup);

    const coreGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f253e,
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.4,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    const wireCoreGeo = new THREE.IcosahedronGeometry(2.38, 1);
    const wireCoreMat = new THREE.MeshBasicMaterial({
      color: 0x18b981,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const wireCoreMesh = new THREE.Mesh(wireCoreGeo, wireCoreMat);
    coreGroup.add(wireCoreMesh);
    disposables.push(wireCoreGeo, wireCoreMat);

    const ring1Geo = new THREE.TorusGeometry(3.45, 0.055, 16, isSoftGl ? 48 : 96);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x18b981,
      emissive: 0x18b981,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
    });
    const ring1Mesh = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1Mesh.rotation.set(0.55, 0.35, 0);
    coreGroup.add(ring1Mesh);
    disposables.push(ring1Geo, ring1Mat);

    const ring2Geo = new THREE.TorusGeometry(4.35, 0.04, 14, isSoftGl ? 48 : 96);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x4c8dff,
      emissive: 0x4c8dff,
      emissiveIntensity: 0.45,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.set(-0.68, 0.42, 0.3);
    coreGroup.add(ring2Mesh);
    disposables.push(ring2Geo, ring2Mat);

    const ring3Geo = new THREE.TorusGeometry(5.3, 0.025, 12, isSoftGl ? 48 : 96);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: 0x71fbbd,
      transparent: true,
      opacity: 0.32,
    });
    const ring3Mesh = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3Mesh.rotation.set(1.1, -0.4, 0.2);
    coreGroup.add(ring3Mesh);
    disposables.push(ring3Geo, ring3Mat);

    // 3. Instanced Quantitative Orderflow Pillars (arcing across horizon)
    const pillarCount = isSoftGl ? 48 : 96;
    const pillarGeo = new THREE.BoxGeometry(0.22, 1.0, 0.22);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.65,
      roughness: 0.25,
      transparent: true,
      opacity: 0.72,
    });
    const pillars = new THREE.InstancedMesh(pillarGeo, pillarMat, pillarCount);
    pillars.frustumCulled = false;
    pillars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const pillarSeeds: { x: number; z: number; phase: number; baseH: number; isBull: boolean }[] = [];
    for (let i = 0; i < pillarCount; i++) {
      const ratio = i / pillarCount;
      const angle = (ratio - 0.5) * Math.PI * 1.15;
      const radius = 15 + (i % 5) * 3.1;
      const x = Math.sin(angle) * radius * 1.35;
      const z = -Math.cos(angle) * radius - 3;
      const isBull = i % 3 !== 0;
      pillarSeeds.push({
        x,
        z,
        phase: i * 0.47,
        baseH: 0.6 + ((i * 17) % 10) * 0.28,
        isBull,
      });
      _color.setHex(isBull ? 0x18b981 : 0x4c8dff);
      pillars.setColorAt(i, _color);
    }
    if (pillars.instanceColor) pillars.instanceColor.needsUpdate = true;
    scene.add(pillars);
    disposables.push(pillarGeo, pillarMat);

    // 4. Instanced Floating Liquidity Micro-Nodes
    const nodeCount = isSoftGl ? 64 : 140;
    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x18b981,
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.3,
    });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodes.frustumCulled = false;
    nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const nodeSeeds: { x: number; y: number; z: number; speed: number; phase: number; spin: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      // Deterministic pseudo-random distribution for consistent aesthetic
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      nodeSeeds.push({
        x: (r1 - 0.5) * 42,
        y: (r2 - 0.5) * 18,
        z: -4 - r3 * 28,
        speed: 0.35 + r1 * 0.75,
        phase: r2 * Math.PI * 2,
        spin: 0.5 + r3 * 1.4,
      });
      _color.setHex(i % 4 === 0 ? 0x4c8dff : 0x18b981);
      nodes.setColorAt(i, _color);
    }
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    scene.add(nodes);
    disposables.push(nodeGeo, nodeMat);

    // Pointer state with exponential damping
    let ptrTargetX = 0;
    let ptrTargetY = 0;
    let ptrSmoothX = 0;
    let ptrSmoothY = 0;
    let themeMix = initialDark ? 0.0 : 1.0;

    const onPointerMove = (e: PointerEvent) => {
      ptrTargetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      ptrTargetY = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let rafId: number | null = null;
    let softTimerId: number | null = null;
    let disposed = false;
    let prevMs = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      if (!isSoftGl) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(sync);
              softTimerId = window.setTimeout(cb, 80);
            } else if (status === gl.WAIT_FAILED) {
              gl.deleteSync(sync);
              softTimerId = window.setTimeout(cb, 80);
            } else {
              softTimerId = window.setTimeout(poll, 16);
            }
          };
          softTimerId = window.setTimeout(poll, 0);
          return;
        }
      }
      softTimerId = window.setTimeout(cb, 80);
    };

    const tick = () => {
      if (disposed || document.hidden) return;

      const now = performance.now();
      const dt = Math.min((now - prevMs) / 1000, 0.1);
      prevMs = now;
      elapsed += dt;

      // Smooth pointer & theme interpolation
      ptrSmoothX = THREE.MathUtils.damp(ptrSmoothX, ptrTargetX, 3.5, dt);
      ptrSmoothY = THREE.MathUtils.damp(ptrSmoothY, ptrTargetY, 3.5, dt);

      const targetMix = themeRef.current === 'dark' ? 0.0 : 1.0;
      themeMix = THREE.MathUtils.damp(themeMix, targetMix, 4.5, dt);

      _targetBg.copy(DARK_BG).lerp(LIGHT_BG, themeMix);
      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_targetBg);
      }
      fog.color.copy(_targetBg);
      fog.density = THREE.MathUtils.lerp(0.022, 0.026, themeMix);

      terrainUniforms.uTime.value = elapsed;
      terrainUniforms.uPointer.value.set(ptrSmoothX, ptrSmoothY);
      terrainUniforms.uThemeMix.value = themeMix;
      terrainUniforms.uPrimaryColor.value.copy(DARK_GRID).lerp(LIGHT_GRID, themeMix);
      terrainUniforms.uSecondaryColor.value.copy(DARK_ACCENT).lerp(LIGHT_ACCENT, themeMix);

      hemiLight.intensity = THREE.MathUtils.lerp(0.9, 1.55, themeMix);
      coreMat.color.setHex(themeMix > 0.5 ? 0x1e3a5f : 0x0f253e);

      // Subtle damped camera parallax
      camera.position.x = THREE.MathUtils.damp(camera.position.x, ptrSmoothX * 2.4, 3.0, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 4.2 + ptrSmoothY * 1.35, 3.0, dt);
      camera.lookAt(1.6 + ptrSmoothX * 0.8, -1.3 + ptrSmoothY * 0.4, -8);

      // Animate Institutional Core Group
      coreGroup.position.y = 1.4 + Math.sin(elapsed * 0.65) * 0.45;
      coreMesh.rotation.y = elapsed * 0.24;
      coreMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.28;
      wireCoreMesh.rotation.y = -elapsed * 0.18;
      wireCoreMesh.rotation.z = elapsed * 0.14;
      ring1Mesh.rotation.z = elapsed * 0.32;
      ring1Mesh.rotation.x = 0.55 + Math.sin(elapsed * 0.4) * 0.12;
      ring2Mesh.rotation.y = 0.42 - elapsed * 0.26;
      ring3Mesh.rotation.z = -elapsed * 0.16;

      // Animate Instanced Orderflow Pillars
      for (let i = 0; i < pillarCount; i++) {
        const s = pillarSeeds[i];
        const pulse = 0.65 + 0.55 * Math.sin(elapsed * 1.15 + s.phase);
        const h = s.baseH * pulse;
        _vec3.set(s.x, -5.8 + h * 0.5, s.z);
        _quat.identity();
        _scale.set(1, h, 1);
        _mat4.compose(_vec3, _quat, _scale);
        pillars.setMatrixAt(i, _mat4);
      }
      pillars.instanceMatrix.needsUpdate = true;

      // Animate Instanced Floating Liquidity Nodes
      for (let i = 0; i < nodeCount; i++) {
        const s = nodeSeeds[i];
        const yWrapped = ((s.y + elapsed * s.speed + 9) % 18) - 9;
        const xDrift = s.x + Math.sin(elapsed * 0.45 + s.phase) * 0.7;
        _vec3.set(xDrift, yWrapped, s.z);
        _euler.set(elapsed * s.spin, elapsed * s.spin * 0.7, 0);
        _quat.setFromEuler(_euler);
        const pulseScale = 0.8 + 0.3 * Math.sin(elapsed * 2.0 + s.phase);
        _scale.set(pulseScale, pulseScale, pulseScale);
        _mat4.compose(_vec3, _quat, _scale);
        nodes.setMatrixAt(i, _mat4);
      }
      nodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !disposed) {
        prevMs = performance.now();
        afterDraw(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Start render loop
    afterDraw(tick);

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (softTimerId !== null) clearTimeout(softTimerId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    />
  );
};
