'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  AssistantConfig,
  AssistantExpression,
  AssistantPosture,
} from '@/lib/types';
import {
  animateMasaRigFrame,
  buildMasa3DRig,
  disposeMasa3DRig,
  type Masa3DRig,
  updateMasaRigCustomization,
} from '@/lib/masa-3d-rig';
import {
  createDefaultMasaRigAnimState,
  type MasaRigAnimState,
} from '@/lib/masa-3d-state';

export interface AssistantCharacter3DProps {
  config: AssistantConfig;
  size: number;
  paused?: boolean;
  expression?: AssistantExpression;
  posture?: AssistantPosture;
  facing?: 'left' | 'right';
  spiralActive?: boolean;
  reducedMotion?: boolean;
  animStateRef?: React.RefObject<MasaRigAnimState>;
  onRendererReady?: (kind: 'three-webgl' | 'svg-fallback') => void;
  className?: string;
}

const STAGE_MULTIPLIER = 1.85;

function detectWebGLCapability(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function AssistantCharacter3D({
  config,
  size,
  paused = false,
  expression,
  posture,
  facing,
  spiralActive = false,
  reducedMotion = false,
  animStateRef,
  onRendererReady,
  className = '',
}: AssistantCharacter3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const localFallbackAnimRef = useRef<MasaRigAnimState>(createDefaultMasaRigAnimState());
  const rigRef = useRef<Masa3DRig | null>(null);
  const configRef = useRef<AssistantConfig>(config);
  const pausedRef = useRef<boolean>(paused);
  const onRendererReadyRef = useRef(onRendererReady);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const startLoopRef = useRef<(() => void) | null>(null);
  const maxAnisoRef = useRef<number>(4);

  useEffect(() => {
    onRendererReadyRef.current = onRendererReady;
  }, [onRendererReady]);

  useEffect(() => {
    configRef.current = config;
    if (rigRef.current) {
      updateMasaRigCustomization(rigRef.current, config, maxAnisoRef.current);
      requestRenderRef.current?.();
    }
  }, [config]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      requestRenderRef.current?.();
      startLoopRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    if (spiralActive) {
      startLoopRef.current?.();
    } else if (reducedMotion) {
      requestRenderRef.current?.();
    } else {
      startLoopRef.current?.();
    }
  }, [expression, posture, facing, spiralActive, reducedMotion]);

  const stageWidth = Math.round(size * STAGE_MULTIPLIER);
  const stageHeight = Math.round(Math.round(size * 1.22) * STAGE_MULTIPLIER);

  // Sync canvas dimensions smoothly if logical size prop changes
  const sizeRef = useRef({ stageWidth, stageHeight });
  const resizeRendererRef = useRef<((w: number, h: number) => void) | null>(null);
  useEffect(() => {
    sizeRef.current = { stageWidth, stageHeight };
    resizeRendererRef.current?.(stageWidth, stageHeight);
    requestRenderRef.current?.();
  }, [stageWidth, stageHeight]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectWebGLCapability();
    if (!supported) {
      onRendererReadyRef.current?.('svg-fallback');
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onRendererReadyRef.current?.('svg-fallback');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(sizeRef.current.stageWidth, sizeRef.current.stageHeight, false);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('data-testid', 'assistant-3d-canvas');
    container.innerHTML = '';
    container.appendChild(canvas);

    maxAnisoRef.current = Math.min(renderer.capabilities.getMaxAnisotropy() || 4, 8);

    const scene = new THREE.Scene();

    // Procedural Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.44;
    pmremGenerator.dispose();

    // Camera calibrated so logical height (2.16u) sits cleanly inside the central 1/1.85 stage box
    const aspect = sizeRef.current.stageWidth / Math.max(1, sizeRef.current.stageHeight);
    const camera = new THREE.PerspectiveCamera(30, aspect, 0.25, 30);
    camera.position.set(0, 1.12, 7.35);
    camera.lookAt(0, 1.03, 0);

    // 3-Point Warm/Cool Studio Lighting + Dark-Mode-Aware Rim Light
    const hemiLight = new THREE.HemisphereLight(0xfff7f2, 0xcab0b6, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3ea, 1.25);
    keyLight.position.set(2.4, 3.6, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeaf2ff, 0.48);
    fillLight.position.set(-2.8, 1.9, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe9f0, 0.72);
    rimLight.position.set(-1.4, 2.5, -3.2);
    scene.add(rimLight);

    const applyThemeLighting = () => {
      const isDark = document.documentElement.classList.contains('dark');
      if (isDark) {
        scene.environmentIntensity = 0.56;
        hemiLight.intensity = 0.78;
        keyLight.intensity = 1.38;
        fillLight.intensity = 0.62;
        rimLight.intensity = 1.42;
      } else {
        scene.environmentIntensity = 0.44;
        hemiLight.intensity = 0.62;
        keyLight.intensity = 1.25;
        fillLight.intensity = 0.48;
        rimLight.intensity = 0.72;
      }
    };
    applyThemeLighting();

    const rig = buildMasa3DRig(maxAnisoRef.current);
    updateMasaRigCustomization(rig, configRef.current, maxAnisoRef.current);
    scene.add(rig.root);
    rigRef.current = rig;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    onRendererReadyRef.current?.('three-webgl');

    resizeRendererRef.current = (w: number, h: number) => {
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };

    let disposed = false;
    let frameId = 0;
    let isLoopScheduled = false;
    let lastTimeMs = performance.now();
    let renderBusy = false;
    let renderDirty = false;

    const getAnimState = () => animStateRef?.current ?? localFallbackAnimRef.current;

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext | WebGLRenderingContext;
      if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const drawSingleFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const deltaSec = Math.min((now - lastTimeMs) / 1000, 0.05);
      lastTimeMs = now;
      animateMasaRigFrame(rig, getAnimState(), deltaSec);
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed || pausedRef.current || document.hidden) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        drawSingleFrame();
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    const tick = () => {
      isLoopScheduled = false;
      if (disposed) return;
      const anim = getAnimState();
      if (pausedRef.current || document.hidden) return;

      // In reduced-motion mode, switch to calm on-demand rendering unless spiral transition is active
      if (anim.reducedMotion && !anim.spiralActive) {
        drawSingleFrame();
        return;
      }

      drawSingleFrame();
      isLoopScheduled = true;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || isLoopScheduled || pausedRef.current || document.hidden) return;
      lastTimeMs = performance.now();
      const anim = getAnimState();
      if (anim.reducedMotion && !anim.spiralActive) {
        requestRender();
        return;
      }
      isLoopScheduled = true;
      frameId = window.requestAnimationFrame(tick);
    };
    startLoopRef.current = startLoop;

    const onVisibilityChange = () => {
      if (document.hidden) {
        isLoopScheduled = false;
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      } else if (!pausedRef.current) {
        startLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isLoopScheduled = false;
      onRendererReadyRef.current?.('svg-fallback');
    };

    const themeObserver = new MutationObserver(() => {
      applyThemeLighting();
      requestRender();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost);

    startLoop();

    return () => {
      disposed = true;
      isLoopScheduled = false;
      requestRenderRef.current = null;
      startLoopRef.current = null;
      resizeRendererRef.current = null;
      rigRef.current = null;

      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      scene.remove(rig.root);
      disposeMasa3DRig(rig);
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [animStateRef]);

  const baseW = size;
  const baseH = Math.round(size * 1.22);

  return (
    <div
      className={`relative select-none pointer-events-none overflow-visible ${className}`}
      style={{ width: baseW, height: baseH }}
      aria-hidden="true"
    >
      <div
        ref={mountRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: stageWidth,
          height: stageHeight,
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
