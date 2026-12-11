"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/* the bust reflects a small studio of its own: a graded dome (deep green below, teal
   above, cream at the horizon) and a few coloured soft boxes, so the pearl picks up
   mint, peach and sky tints as it turns */
function pearlEnvironment(): THREE.Scene {
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {},
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "varying vec3 vP; void main(){ float h = clamp(vP.y / 20.0, -1.0, 1.0);" +
        " vec3 low = vec3(0.16, 0.42, 0.31); vec3 mid = vec3(0.93, 0.88, 0.78); vec3 top = vec3(0.55, 0.78, 0.86);" +
        " vec3 c = h < 0.0 ? mix(low, mid, smoothstep(-1.0, 0.0, h)) : mix(mid, top, smoothstep(0.0, 1.0, h));" +
        " gl_FragColor = vec4(c, 1.0); }",
    }),
  );
  env.add(dome);
  const box = (color: number, x: number, y: number, z: number, w: number, h: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  box(0xdde9e3, -6, 8, 6, 6, 4); // key panel, top left
  box(0xffd9b8, 8, 3, -4, 5, 7); // peach, right behind
  box(0x9fe9cc, -9, 1, -5, 5, 7); // mint, left behind
  box(0xbfe6ff, 2, 9, -2, 6, 3); // sky, overhead
  box(0xfff6dc, 0, -4, 9, 8, 2); // warm bounce, low front
  return env;
}
/* a fine noise tile for the roughness map: the surface sparkles under the panels */
function grainTexture(): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.floor(Math.random() * 135);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  return tex;
}

/* a point on the figure, in fractions of its bounding box: x across from the centre
   (arms included, so the torso is within about +-0.1), y up from the feet, z front (+) to
   back (-); nx/nz is the direction the point faces, used to fade dots on the far side;
   zoom is how close the camera comes when the point is in focus (1 = the whole body) */
export type BodyMarker = { id: string; x: number; y: number; z: number; nx?: number; nz?: number; zoom?: number };

/* the light stage behind the figure, shared with the section's CSS */
export const FIGURE_STAGE = "#e6ece6";

/* the full-body camera distance; focus divides it by the marker's zoom */
const FIGURE_DISTANCE = 7.4;

/* two framings of the same matte body: "figure" is the full body (drag to orbit, turns to
   present whichever system is open, glides in close on the system in focus, and pins the
   children with a data-marker attribute to their spot on the body); "bust" is the hero's
   head-and-shoulders portrait that turns to follow the cursor. turn: an explicit target in
   radians for the figure; without it the figure steps 0.34 rad per system */
export function MyHealthBodyModel({
  active = 0,
  turn,
  variant = "figure",
  markers,
  focus = null,
  onReady,
  children,
}: {
  active?: number;
  turn?: number;
  variant?: "figure" | "bust";
  markers?: readonly BodyMarker[];
  focus?: BodyMarker | null; // the camera glides in on this point; null frames the whole body
  onReady?: () => void; // the figure is loaded (or the silhouette is standing in)
  children?: ReactNode;
}) {
  const bust = variant === "bust";
  const mountRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const turnRef = useRef(turn);
  const markersRef = useRef(markers);
  const focusRef = useRef(focus);
  const onReadyRef = useRef(onReady);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false); // WebGL unavailable: the silhouette stays

  useEffect(() => {
    activeRef.current = active;
    turnRef.current = turn;
    markersRef.current = markers;
    focusRef.current = focus;
    onReadyRef.current = onReady;
  }, [active, turn, markers, focus, onReady]);

  /* no WebGL: pin the dots to the silhouette instead, so the section still works */
  useEffect(() => {
    const mount = mountRef.current;
    const overlay = overlayRef.current;
    const svg = mount?.querySelector("svg");
    if (!failed || !mount || !overlay || !svg || !markers?.length) return;
    const place = () => {
      const mr = mount.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      for (const m of markers) {
        const el = overlay.querySelector<HTMLElement>(`[data-marker="${m.id}"]`);
        if (!el) continue;
        const px = sr.left - mr.left + (0.5 + m.x) * sr.width;
        const py = sr.top - mr.top + (1 - m.y) * sr.height;
        const front = (m.nz ?? 1) >= 0;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = front ? "1" : "0";
        el.style.pointerEvents = front ? "auto" : "none";
        el.tabIndex = front ? 0 : -1;
      }
    };
    const observer = new ResizeObserver(place);
    observer.observe(mount);
    place();
    return () => observer.disconnect();
  }, [failed, markers]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 100);
    camera.position.set(0, 0.35, FIGURE_DISTANCE);
    /* bust: keep the head near the top of the stage; the visible height widens on
       narrow stages so the shoulders still read */
    let headTop = 1.6;
    const view = { cy: 1.1, z: 2.4 };
    const frameBust = () => {
      const aspect = camera.aspect || 1;
      /* head-dominant like a portrait: the head takes about half the stage height and the
         shoulders run out of the bottom; narrow stages open up a little */
      const visible = aspect >= 1.5 ? 0.83 : aspect >= 1 ? 0.83 * (1.5 / aspect) ** 0.7 : 0.83 * (1 / aspect) ** 0.5 * 1.33;
      view.cy = headTop + 0.16 * visible - visible / 2;
      view.z = visible / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(0, view.cy, view.z);
      camera.lookAt(0, view.cy, 0);
    };

    /* no WebGL (blocked, software-only, old device): keep the silhouette and stop here
       instead of throwing inside the effect and taking the page down with it */
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      onReadyRef.current?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    mount.appendChild(renderer.domElement);

    /* the soft studio: its mint, peach and sky tints show faintly in the matte surface */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(pearlEnvironment(), 0.02).texture;
    scene.environment = envTexture;
    if (!bust) scene.environmentIntensity = 0.6;

    const body = new THREE.Group();
    scene.add(body);

    /* soft studio light for the matte finish: white key, cool fill, mint and cream rims. The
       figure stands on a pale stage, so it gets less ambient and a harder key: the shaded
       side is what separates a matte pale body from a pale background */
    scene.add(new THREE.HemisphereLight(0xdff5ea, 0x2f6e52, bust ? 0.45 : 0.22));
    const key = new THREE.DirectionalLight(0xffffff, bust ? 0.9 : 1.25);
    key.position.set(-2.6, 4, 3.2);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xbfe6ff, bust ? 0.4 : 0.18);
    fill.position.set(2.5, 1, 4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x5ee0b8, bust ? 2.2 : 1.4);
    rim.position.set(-4, 2, -2.5);
    scene.add(rim);
    const rim2 = new THREE.DirectionalLight(0xffc9a0, bust ? 1.8 : 1.1);
    rim2.position.set(4, 1.5, -3);
    scene.add(rim2);

    let model: THREE.Object3D | null = null;
    let disposed = false;
    const loader = new GLTFLoader();
    loader.load(
      "/models/human-body.glb",
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        /* frame the figure: scale to fit the camera frustum (~3.5 units visible),
           and re-center AFTER scaling so the offset is in scaled units too;
           the old order left the model shoved off-frame when the GLB's own
           origin sat far from its geometric center */
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = 3.2 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.copy(center).multiplyScalar(-scale);
        /* one fresh material for the whole body, the same in the hero and the body section:
           a matte pale mint, a soft sheen instead of gloss, and only a whisper of the
           thin-film shimmer so the studio's tints still drift across it as it turns */
        const skin = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(0xd3e6dc),
          roughness: 0.78,
          roughnessMap: grainTexture(),
          metalness: 0.0,
          clearcoat: 0,
          iridescence: 0.25,
          iridescenceIOR: 1.6,
          iridescenceThicknessRange: [150, 350],
          sheen: 0.6,
          sheenColor: new THREE.Color(0xe6f4ee),
          sheenRoughness: 0.6,
          envMapIntensity: 0.55,
          specularIntensity: 0.4,
        });
        model.traverse((node) => {
          if (!(node instanceof THREE.Mesh)) return;
          node.castShadow = false;
          node.receiveShadow = false;
          node.material = skin;
        });
        body.add(model);
        if (!bust) {
          const ry = body.rotation.y;
          const py = body.position.y;
          body.rotation.y = 0;
          body.position.y = 0;
          body.updateMatrixWorld(true);
          bounds = new THREE.Box3().setFromObject(model);
          body.rotation.y = ry;
          body.position.y = py;
        }
        if (bust) {
          /* turn about the base of the neck rather than the feet, and frame the head */
          const framed = new THREE.Box3().setFromObject(body);
          const pivotY = framed.max.y - 0.78;
          model.position.y -= pivotY;
          body.position.y = pivotY;
          headTop = framed.max.y;
          frameBust();
        }
        setLoaded(true);
        onReadyRef.current?.();
      },
      undefined,
      () => {
        if (disposed) return;
        setFailed(true);
        onReadyRef.current?.();
      },
    );

    /* figure: drag to orbit. bust: the head turns a little toward the cursor instead */
    const controls = bust ? null : new OrbitControls(camera, renderer.domElement);
    if (controls) {
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.minPolarAngle = Math.PI * 0.32;
      controls.maxPolarAngle = Math.PI * 0.68;
      controls.rotateSpeed = 0.45;
    }
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (bust) window.addEventListener("pointermove", onPointer, { passive: true });

    /* the dots: each frame the marker fractions become a point on the figure, follow the
       body's turn, project to the stage and land on the matching data-marker element; dots
       facing away from the camera fade and stop taking clicks */
    let bounds: THREE.Box3 | null = null;
    const stage = { w: 0, h: 0 };
    const markerEls = new Map<string, HTMLElement>();
    const point = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const toCamera = new THREE.Vector3();
    const boxSize = new THREE.Vector3();
    const boxCenter = new THREE.Vector3();
    /* a marker's point on the figure, in the body's local space */
    const markerPoint = (m: BodyMarker, out: THREE.Vector3) => {
      if (!bounds) return out.set(0, 0, 0);
      bounds.getSize(boxSize);
      bounds.getCenter(boxCenter);
      return out.set(bounds.min.x + (0.5 + m.x) * boxSize.x, bounds.min.y + m.y * boxSize.y, boxCenter.z + m.z * boxSize.z);
    };
    const focusPoint = new THREE.Vector3();
    const viewDir = new THREE.Vector3();
    let distance = FIGURE_DISTANCE;
    /* the camera's target eases onto the point in focus and the camera slides in along
       its own line of sight, so a drag-turned view keeps its angle */
    const frameFocus = () => {
      if (!controls) return;
      const f = focusRef.current;
      const wanted = f && bounds ? FIGURE_DISTANCE / (f.zoom ?? 2) : FIGURE_DISTANCE;
      if (f && bounds) body.localToWorld(markerPoint(f, focusPoint));
      else focusPoint.set(0, 0, 0);
      controls.target.lerp(focusPoint, 0.09);
      distance += (wanted - distance) * 0.09;
      viewDir.copy(camera.position).sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(viewDir, distance);
    };
    const markerEl = (id: string) => {
      let el = markerEls.get(id);
      if (!el || !el.isConnected) {
        el = overlayRef.current?.querySelector<HTMLElement>(`[data-marker="${id}"]`) ?? undefined;
        if (el) markerEls.set(id, el);
      }
      return el;
    };
    const placeMarkers = () => {
      const list = markersRef.current;
      if (!list?.length || !bounds) return;
      for (const m of list) {
        const el = markerEl(m.id);
        if (!el) continue;
        body.localToWorld(markerPoint(m, point));
        toCamera.copy(camera.position).sub(point).normalize();
        normal.set(m.nx ?? 0, 0, m.nz ?? 1).normalize().applyQuaternion(body.quaternion);
        const facing = THREE.MathUtils.clamp((normal.dot(toCamera) + 0.12) / 0.42, 0, 1);
        point.project(camera);
        const px = ((point.x + 1) / 2) * stage.w;
        const py = ((1 - point.y) / 2) * stage.h;
        /* out of frame (the camera is in close on another system): gone, not merely clipped */
        const inFrame = px > -8 && px < stage.w + 8 && py > -8 && py < stage.h + 8;
        const alpha = inFrame ? facing : 0;
        const live = alpha >= 0.35;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = alpha.toFixed(2);
        el.style.pointerEvents = live ? "auto" : "none";
        if (el.tabIndex !== (inFrame ? 0 : -1)) el.tabIndex = inFrame ? 0 : -1;
      }
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    let frame = 0;
    const restY = () => body.position.y;
    const baseY = { v: 0 };
    const draw = () => {
      const time = clock.getElapsedTime();
      if (bust) {
        /* the head turns toward the cursor and the camera drifts the other way, so the
           whole portrait shifts in parallax; a slow sway keeps it alive when the cursor rests */
        /* a subtle turn: the face keeps looking out of the centre of the stage */
        const sway = reduced ? 0 : Math.sin(time * 0.35) * 0.025;
        const targetY = (reduced ? 0 : pointer.x * 0.2) + sway;
        const targetX = reduced ? 0 : pointer.y * 0.06;
        body.rotation.y += (targetY - body.rotation.y) * 0.05;
        body.rotation.x += (targetX - body.rotation.x) * 0.05;
        const camX = reduced ? 0 : pointer.x * 0.07;
        const camY = view.cy - (reduced ? 0 : pointer.y * 0.035);
        camera.position.x += (camX - camera.position.x) * 0.05;
        camera.position.y += (camY - camera.position.y) * 0.05;
        camera.position.z = view.z;
        camera.lookAt(0, view.cy, 0);
        if (!reduced && model) {
          if (!baseY.v) baseY.v = restY();
          body.position.y = baseY.v + Math.sin(time * 0.6) * 0.018;
        }
      } else {
        const target = turnRef.current ?? activeRef.current * 0.34 - 0.3;
        body.rotation.y += (target - body.rotation.y) * 0.085;
        if (!reduced) body.position.y = Math.sin(time * 0.78) * 0.045;
        frameFocus();
        controls?.update();
        placeMarkers();
      }
      renderer.render(scene, camera);
      if (visible && !disposed) frame = requestAnimationFrame(draw);
      else running = false;
    };
    /* the loop only runs while the stage is on (or within 80px of) the screen: the membership
       page keeps this canvas mounted through a long pinned scroll, and the home page keeps it
       mounted far below the fold, so an always-on rAF loop burnt GPU time drawing nothing */
    let visible = true;
    let running = false;
    const start = () => {
      if (running || disposed) return;
      running = true;
      frame = requestAnimationFrame(draw);
    };
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { rootMargin: "80px" },
    );
    onScreen.observe(mount);

    const resize = () => {
      const { width, height } = mount.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height); // sets the CSS size too: without it the canvas box is DPR times too big
      stage.w = width;
      stage.h = height;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (bust) frameBust();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();
    start();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      onScreen.disconnect();
      controls?.dispose();
      window.removeEventListener("pointermove", onPointer);
      body.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry?.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => material.dispose());
      });
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [bust]);

  return (
    <div
      ref={mountRef}
      role={children ? undefined : "img"}
      aria-label={children ? undefined : bust ? "3D portrait that turns to follow your cursor" : "3D body model, drag to turn"}
      className={`relative h-full w-full ${bust ? "" : "cursor-grab active:cursor-grabbing"}`}
    >
      {bust ? (
        <svg
          viewBox="0 0 320 320"
          fill="none"
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-1/2 h-[86%] -translate-x-1/2 -translate-y-1/2 text-white transition-opacity duration-700 ${loaded && !failed ? "opacity-0" : "opacity-30"}`}
        >
          <circle cx="160" cy="112" r="74" fill="currentColor" fillOpacity=".5" />
          <path d="M40 320c8-64 54-102 120-102s112 38 120 102H40Z" fill="currentColor" fillOpacity=".4" />
        </svg>
      ) : (
        <svg
        viewBox="0 0 220 620"
        fill="none"
        aria-hidden
        className={`pointer-events-none absolute left-1/2 top-1/2 h-[78%] -translate-x-1/2 -translate-y-1/2 text-[#6bd38b] transition-opacity duration-700 ${loaded && !failed ? "opacity-0" : "opacity-45"}`}
      >
        <circle cx="110" cy="56" r="34" fill="currentColor" fillOpacity=".5" />
        <path d="M78 108c10-13 54-13 64 0l20 158-25 119 23 201h-34l-16-159-16 159H60l23-201-25-119 20-158Z" fill="currentColor" fillOpacity=".34" />
        <path d="m78 121-28 38-31 137m123-175 28 38 31 137" stroke="currentColor" strokeOpacity=".58" strokeWidth="21" strokeLinecap="round" />
        <path d="M110 102v325M70 266h80" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" strokeDasharray="5 8" />
        </svg>
      )}
      {children ? (
        <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-[1]">
          {children}
        </div>
      ) : null}
    </div>
  );
}
