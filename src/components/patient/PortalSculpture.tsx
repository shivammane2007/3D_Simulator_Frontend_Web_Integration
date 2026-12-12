'use client';

import { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { cn } from '@/lib/utils';

const MODEL_URL = '/models/female_head.glb';

export function PortalSculpture({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let cleanupViewer: (() => void) | null = null;

    async function initSculpture() {
      if (!host) return;

      const [THREE, { GLTFLoader }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/loaders/GLTFLoader.js'),
      ]);

      if (cancelled) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      let width = host.clientWidth || 268;
      let height = host.clientHeight || 268;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      renderer.domElement.className = 'block size-full';
      host.innerHTML = '';
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / (height || 1), 0.05, 50);

      const isDarkInit = document.documentElement.classList.contains('dark');

      const hemiLight = new THREE.HemisphereLight(
        isDarkInit ? 0xf5ece2 : 0xfff8ee,
        isDarkInit ? 0x2d3d37 : 0xd6c8b8,
        isDarkInit ? 1.18 : 1.25
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff5e8, isDarkInit ? 1.75 : 1.85);
      keyLight.position.set(2.4, 3.2, 4.0);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xf3ede2, isDarkInit ? 0.82 : 0.88);
      fillLight.position.set(-3.2, 0.8, 2.2);
      scene.add(fillLight);

      const rimLightWarm = new THREE.DirectionalLight(0xffead6, isDarkInit ? 1.25 : 0.6);
      rimLightWarm.position.set(0.4, 2.4, -3.5);
      scene.add(rimLightWarm);

      const rimLightSage = new THREE.DirectionalLight(0x8ec2b2, isDarkInit ? 0.55 : 0.18);
      rimLightSage.position.set(-2.8, 1.4, -3.2);
      scene.add(rimLightSage);

      const skinMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0xe4b49a : 0xdfaf94,
        roughness: 0.52,
        metalness: 0.02,
        vertexColors: true,
        side: THREE.DoubleSide,
      });

      const hairMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0x6a432c : 0x583724,
        roughness: isDarkInit ? 0.48 : 0.5,
        metalness: 0.06,
        side: THREE.DoubleSide,
      });

      const eyebrowMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0x201b19 : 0x1a1615,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });

      const eyeMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0xe4dfd8 : 0xf0ebe3,
        roughness: 0.13,
        metalness: 0.03,
        vertexColors: true,
        side: THREE.DoubleSide,
      });

      const applyTheme = (isDark: boolean) => {
        skinMaterial.color.setHex(isDark ? 0xe4b49a : 0xdfaf94);
        hairMaterial.color.setHex(isDark ? 0x6a432c : 0x583724);
        hairMaterial.roughness = isDark ? 0.48 : 0.5;
        eyebrowMaterial.color.setHex(isDark ? 0x201b19 : 0x1a1615);
        eyeMaterial.color.setHex(isDark ? 0xe4dfd8 : 0xf0ebe3);

        hemiLight.color.setHex(isDark ? 0xf5ece2 : 0xfff8ee);
        hemiLight.groundColor.setHex(isDark ? 0x2d3d37 : 0xd6c8b8);
        hemiLight.intensity = isDark ? 1.18 : 1.25;
        keyLight.intensity = isDark ? 1.75 : 1.85;
        fillLight.intensity = isDark ? 0.82 : 0.88;
        rimLightWarm.intensity = isDark ? 1.25 : 0.6;
        rimLightSage.intensity = isDark ? 0.55 : 0.18;
      };

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const targetVec = new THREE.Vector3(0, -0.05, 0.05);

      let loadedRoot: THREE.Object3D | null = null;
      let modelReady = false;
      let contextLost = false;
      let isVisible = true;
      let rafId = 0;
      let lastTs = 0;
      let swayPhase = 0;

      // Full 360-degree orbit state with rotational inertia & responsive hover parallax
      let azimuth = 0.22;
      let polar = 1.44;
      let velAz = 0;
      let velPolar = 0;
      let hasUserDragged = false;
      let isDragging = false;
      let activePointerId: number | null = null;
      let lastPointerX = 0;
      let lastPointerY = 0;
      let hoverTargetX = 0;
      let hoverTargetY = 0;
      let hoverCurrentX = 0;
      let hoverCurrentY = 0;

      const renderFrame = () => {
        if (cancelled || contextLost || !modelReady) return;

        // Frame cleanly inside the open central window so the head never overlaps badges or buttons
        const isCompact = width < 280;
        const radius = isCompact ? 7.1 : 6.55;
        targetVec.set(0, isCompact ? -0.09 : -0.05, 0.05);

        const idleSway =
          reducedMotion.matches || isDragging || hasUserDragged
            ? 0
            : Math.sin(swayPhase * 0.6) * 0.16;
        const effAz = azimuth + idleSway + (isDragging ? 0 : hoverCurrentX * 0.14);
        const effPolar = Math.max(
          0.78,
          Math.min(2.02, polar + (isDragging ? 0 : hoverCurrentY * 0.08))
        );

        const sinPhi = Math.sin(effPolar);
        camera.position.set(
          targetVec.x + radius * sinPhi * Math.sin(effAz),
          targetVec.y + radius * Math.cos(effPolar),
          targetVec.z + radius * sinPhi * Math.cos(effAz)
        );
        camera.lookAt(targetVec);
        camera.updateMatrixWorld();

        renderer.render(scene, camera);
      };

      const stopLoop = () => {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastTs = 0;
      };

      const tick = (now: number) => {
        rafId = 0;
        if (cancelled || contextLost || !modelReady || !isVisible || document.hidden) return;

        const dt = Math.min(0.05, (now - (lastTs || now)) / 1000);
        lastTs = now;
        swayPhase += dt;

        if (!isDragging) {
          azimuth += velAz * dt;
          polar = Math.max(0.78, Math.min(2.02, polar + velPolar * dt));
          const friction = Math.exp(-5.5 * Math.max(dt, 0.001));
          velAz *= friction;
          velPolar *= friction;
          if (Math.abs(velAz) < 0.002) velAz = 0;
          if (Math.abs(velPolar) < 0.002) velPolar = 0;

          const pDamp = 1 - Math.exp(-6 * Math.max(dt, 0.001));
          hoverCurrentX += (hoverTargetX - hoverCurrentX) * pDamp;
          hoverCurrentY += (hoverTargetY - hoverCurrentY) * pDamp;
        }

        renderFrame();
        scheduleLoop();
      };

      const scheduleLoop = () => {
        if (
          !rafId &&
          !cancelled &&
          !contextLost &&
          modelReady &&
          isVisible &&
          !document.hidden &&
          !reducedMotion.matches
        ) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const syncPlayback = () => {
        stopLoop();
        if (reducedMotion.matches) {
          renderFrame();
        } else {
          scheduleLoop();
        }
      };

      const nextFrame = () =>
        new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => resolve());
        });

      const processLoadedModel = async (root: THREE.Object3D) => {
        loadedRoot = root;

        // Slice 1: Orient face toward +Z world, then center & normalize to targetHeight = 2.05
        root.rotation.y = -Math.PI / 2;
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 2.05 / (Math.max(size.x, size.y, size.z) || 1);
        root.scale.multiplyScalar(scale);
        root.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        root.position.set(-scaledCenter.x, -scaledCenter.y - 0.04, -scaledCenter.z);
        root.updateMatrixWorld(true);

        const meshes: THREE.Mesh[] = [];
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh);
        });

        await nextFrame();
        if (cancelled) return;

        const vTmp = new THREE.Vector3();
        const smoothstep = (edge0: number, edge1: number, x: number) => {
          const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
          return t * t * (3 - 2 * t);
        };

        // Slice 2: Assign hair/brow materials & natural skin/lip shading
        for (const mesh of meshes) {
          const geom = mesh.geometry;
          if (!geom) continue;
          if (!geom.attributes.normal) geom.computeVertexNormals();
          const posAttr = geom.attributes.position;
          const vCount = posAttr ? posAttr.count : 0;

          if (vCount > 30000) {
            mesh.material = skinMaterial;
            if (posAttr) {
              const colors = new Float32Array(vCount * 3);
              mesh.updateMatrixWorld(true);

              for (let i = 0; i < vCount; i++) {
                vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
                const vx = vTmp.x;
                const vy = vTmp.y;
                const vz = vTmp.z;

                let r = 1.0;
                let g = 1.0;
                let b = 1.0;

                if (vy > 0.68 && vz < 0.48) {
                  const yBlend = smoothstep(0.68, 0.80, vy);
                  const zBlend = smoothstep(0.48, 0.34, vz);
                  const scalp = yBlend * zBlend;
                  r = r * (1 - scalp) + 0.28 * scalp;
                  g = g * (1 - scalp) + 0.17 * scalp;
                  b = b * (1 - scalp) + 0.12 * scalp;
                }

                if (vz > 0.48 && Math.abs(vx) < 0.135 && vy > -0.155 && vy < -0.065) {
                  const xW = 1 - smoothstep(0.06, 0.135, Math.abs(vx));
                  const yCenter = -0.112;
                  const yW = 1 - smoothstep(0.015, 0.048, Math.abs(vy - yCenter));
                  const lipMix = xW * yW * 0.22;
                  r = r * (1 - lipMix) + 0.90 * lipMix;
                  g = g * (1 - lipMix) + 0.66 * lipMix;
                  b = b * (1 - lipMix) + 0.64 * lipMix;
                }

                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
              }

              geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            }
          } else if (vCount >= 18000) {
            mesh.material = eyebrowMaterial;
          } else if (vCount < 12000) {
            mesh.material = hairMaterial;
          }
        }

        await nextFrame();
        if (cancelled) return;

        // Slice 3: Reshape concave pupil pit onto a smooth convex corneal dome & fill natural eyes
        for (const mesh of meshes) {
          const geom = mesh.geometry;
          if (!geom) continue;
          const posAttr = geom.attributes.position;
          const vCount = posAttr ? posAttr.count : 0;

          if (vCount >= 12000 && vCount < 18000) {
            mesh.material = eyeMaterial;

            if (posAttr) {
              const colors = new Float32Array(vCount * 3);
              mesh.updateMatrixWorld(true);
              const invMatrixWorld = mesh.matrixWorld.clone().invert();
              let reshapedCornea = false;

              for (let i = 0; i < vCount; i++) {
                vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
                const vx = vTmp.x;
                const vy = vTmp.y;
                const vz = vTmp.z;

                const cx = vx >= 0 ? 0.19 : -0.19;
                const cy = 0.266;
                const dx = vx - cx;
                const dy = vy - cy;
                const dist = Math.hypot(dx, dy);

                let vzFinal = vz;
                if (vz > 0.36 && dist < 0.060) {
                  const tDome = 1 - smoothstep(0.032, 0.060, dist);
                  const radialSq = Math.min(1, (dist / 0.038) * (dist / 0.038));
                  const domeZ = 0.500 + 0.004 * (1 - radialSq);
                  const liftedZ = vz * (1 - tDome) + Math.max(vz, domeZ) * tDome;
                  if (Math.abs(liftedZ - vz) > 1e-5) {
                    vzFinal = liftedZ;
                    vTmp.set(vx, vy, vzFinal).applyMatrix4(invMatrixWorld);
                    posAttr.setXYZ(i, vTmp.x, vTmp.y, vTmp.z);
                    reshapedCornea = true;
                  }
                }

                let r = 0.98;
                let g = 0.97;
                let b = 0.95;

                if (vzFinal > 0.36) {
                  const scleraEdge = smoothstep(0.049, 0.056, dist);
                  if (scleraEdge < 1) {
                    const irisRadial = smoothstep(0.022, 0.038, dist);
                    const limbus = smoothstep(0.043, 0.051, dist);

                    let ir = 0.145 * (1 - irisRadial) + 0.082 * irisRadial;
                    let ig = 0.068 * (1 - irisRadial) + 0.038 * irisRadial;
                    let ib = 0.030 * (1 - irisRadial) + 0.017 * irisRadial;

                    ir = ir * (1 - limbus) + 0.022 * limbus;
                    ig = ig * (1 - limbus) + 0.012 * limbus;
                    ib = ib * (1 - limbus) + 0.008 * limbus;

                    const pupilMix = 1 - smoothstep(0.018, 0.024, dist);
                    ir = ir * (1 - pupilMix) + 0.006 * pupilMix;
                    ig = ig * (1 - pupilMix) + 0.005 * pupilMix;
                    ib = ib * (1 - pupilMix) + 0.005 * pupilMix;

                    r = ir * (1 - scleraEdge) + r * scleraEdge;
                    g = ig * (1 - scleraEdge) + g * scleraEdge;
                    b = ib * (1 - scleraEdge) + b * scleraEdge;
                  }

                  const lidShadow = 1 - 0.30 * smoothstep(0.278, 0.320, vy);
                  r *= lidShadow;
                  g *= lidShadow;
                  b *= lidShadow;
                }

                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
              }

              if (reshapedCornea) {
                posAttr.needsUpdate = true;
                geom.computeVertexNormals();
              }

              geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            }
          }
        }

        await nextFrame();
        if (cancelled) return;

        // Slice 4: Compile shaders, warm-render initial frame, then reveal smoothly
        scene.add(root);
        modelReady = true;

        const isCompact = width < 280;
        const radius0 = isCompact ? 7.1 : 6.55;
        targetVec.set(0, isCompact ? -0.09 : -0.05, 0.05);
        const sin0 = Math.sin(polar);
        camera.position.set(
          targetVec.x + radius0 * sin0 * Math.sin(azimuth),
          targetVec.y + radius0 * Math.cos(polar),
          targetVec.z + radius0 * sin0 * Math.cos(azimuth)
        );
        camera.lookAt(targetVec);
        camera.updateMatrixWorld();
        renderer.compile(scene, camera);

        await nextFrame();
        if (cancelled) return;

        renderFrame();
        await nextFrame();
        if (cancelled) return;

        setActive(true);
        syncPlayback();
      };

      const loader = new GLTFLoader();
      loader.load(
        MODEL_URL,
        (gltf) => {
          if (cancelled) return;
          void processLoadedModel(gltf.scene);
        },
        undefined,
        () => {
          if (!cancelled) setActive(false);
        }
      );

      const onPointerDown = (e: PointerEvent) => {
        if (!modelReady || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (e.pointerType === 'mouse') e.preventDefault();
        isDragging = true;
        hasUserDragged = true;
        activePointerId = e.pointerId;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        velAz = 0;
        velPolar = 0;
        host.style.cursor = 'grabbing';
      };

      const onPointerMove = (e: PointerEvent) => {
        if (isDragging && e.pointerId === activePointerId) {
          const dx = e.clientX - lastPointerX;
          const dy = e.clientY - lastPointerY;
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;

          const yawStep = dx * 0.017;
          const pitchStep = e.pointerType === 'touch' ? dy * 0.006 : dy * 0.01;
          azimuth -= yawStep;
          polar = Math.max(0.78, Math.min(2.02, polar - pitchStep));
          velAz = Math.max(-14, Math.min(14, -yawStep * 45));
          velPolar = Math.max(-6, Math.min(6, -pitchStep * 40));

          if (reducedMotion.matches) renderFrame();
          return;
        }

        if (e.pointerType === 'mouse' && !reducedMotion.matches) {
          const rect = host.getBoundingClientRect();
          hoverTargetX = Math.max(
            -1,
            Math.min(1, ((e.clientX - rect.left - rect.width / 2) / (window.innerWidth || 1)) * 2)
          );
          hoverTargetY = Math.max(
            -1,
            Math.min(1, ((e.clientY - rect.top - rect.height / 2) / (window.innerHeight || 1)) * 2)
          );
        }
      };

      const onPointerEnd = (e: PointerEvent) => {
        if (!isDragging || e.pointerId !== activePointerId) return;
        isDragging = false;
        activePointerId = null;
        host.style.cursor = 'grab';
      };

      const viewObserver = new IntersectionObserver(([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        syncPlayback();
      });

      const resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        if (Math.abs(rect.width - width) < 1 && Math.abs(rect.height - height) < 1) return;
        width = rect.width;
        height = rect.height;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderFrame();
      });

      const themeObserver = new MutationObserver(() => {
        applyTheme(document.documentElement.classList.contains('dark'));
        if (reducedMotion.matches) renderFrame();
      });

      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        stopLoop();
        setActive(false);
      };

      const onContextRestored = () => {
        contextLost = false;
        if (modelReady) {
          renderer.compile(scene, camera);
          renderFrame();
          setActive(true);
          syncPlayback();
        }
      };

      viewObserver.observe(host);
      resizeObserver.observe(host);
      themeObserver.observe(document.documentElement, {
        attributeFilter: ['class'],
      });
      host.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerEnd);
      window.addEventListener('pointercancel', onPointerEnd);
      document.addEventListener('visibilitychange', syncPlayback);
      reducedMotion.addEventListener('change', syncPlayback);
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      cleanupViewer = () => {
        stopLoop();
        viewObserver.disconnect();
        resizeObserver.disconnect();
        themeObserver.disconnect();
        host.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerEnd);
        window.removeEventListener('pointercancel', onPointerEnd);
        document.removeEventListener('visibilitychange', syncPlayback);
        reducedMotion.removeEventListener('change', syncPlayback);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        skinMaterial.dispose();
        hairMaterial.dispose();
        eyebrowMaterial.dispose();
        eyeMaterial.dispose();
        if (loadedRoot) {
          loadedRoot.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              (child as THREE.Mesh).geometry?.dispose();
            }
          });
        }
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
      };
    }

    void initSculpture();

    return () => {
      cancelled = true;
      cleanupViewer?.();
    };
  }, []);

  return (
    <div
      aria-label="Interactive 360-degree 3D facial model — drag to rotate"
      className={cn(
        'relative cursor-grab touch-pan-y select-none active:cursor-grabbing',
        className
      )}
    >
      <span className="portal-sculpture-shadow pointer-events-none" />
      {!active && <span className="portal-sculpture-fallback pointer-events-none" />}
      <div
        ref={hostRef}
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-500',
          active ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
}
