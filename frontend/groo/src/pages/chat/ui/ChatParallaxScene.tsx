import * as THREE from "three";
import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, ReactThreeFiber, useFrame, useThree } from "@react-three/fiber";
import { Plane, useAspect, useTexture } from "@react-three/drei";
import {
  DepthOfField,
  EffectComposer,
  Vignette,
} from "@react-three/postprocessing";

import bgImage from "../assets/bg.jpg";
import starsImage from "../assets/stars.png";
import groundImage from "../assets/ground.png";
import grooMainImage from "../assets/groo_main.png";
import leavesBackImage from "../assets/leaves1.png";
import leavesFrontImage from "../assets/leaves2.png";
import Fireflies from "./Fireflies";
import "./LayerMaterial";

useTexture.preload([
  bgImage,
  starsImage,
  groundImage,
  grooMainImage,
  leavesBackImage,
  leavesFrontImage,
]);

type LayerConfig = {
  texture: THREE.Texture;
  z: number;
  factor: number;
  scale: ReactThreeFiber.Vector3;
  scaleFactor?: number;
  planeScale?: number;
  offset?: [number, number];
  wiggle?: number;
  isCharacter?: boolean;
};

type ChatParallaxSceneProps = {
  isSpeaking?: boolean;
  onReady?: () => void;
};

type ParallaxSceneProps = ChatParallaxSceneProps & {
  pointerRef: PointerRef;
};

const CHARACTER_OFFSET: [number, number] = [-0.15, -0.2];
const CHARACTER_SCALE = 0.5;
const FIREFLY_COLORS = ["orange"];
const LAYER_Z = {
  bg: -80,
  stars: -40,
  ground: 0,
  character: 60,
  leavesBack: 90,
  leavesFront: 110,
} as const;
const CHARACTER_Z = LAYER_Z.character;

type PointerRef = React.MutableRefObject<{ x: number; y: number }>;

const LightLeak = ({ pointerRef }: { pointerRef: PointerRef }) => {
  const { viewport } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Texture();
    const gradient = ctx.createRadialGradient(
      size * 0.18,
      size * 0.2,
      size * 0.08,
      size * 0.18,
      size * 0.2,
      size * 0.75,
    );
    gradient.addColorStop(0, "rgba(255, 240, 205, 0.85)");
    gradient.addColorStop(0.25, "rgba(255, 224, 170, 0.4)");
    gradient.addColorStop(0.55, "rgba(255, 210, 140, 0.18)");
    gradient.addColorStop(1, "rgba(255, 210, 140, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.Texture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame(() => {
    const cursor = pointerRef.current;
    const leftFactor = THREE.MathUtils.clamp((cursor.x - 0.1) / 0.9, 0, 1);
    const intensity = Math.pow(leftFactor, 1.4);
    if (materialRef.current) {
      materialRef.current.opacity = intensity * 0.24;
    }
    if (meshRef.current) {
      const targetX =
        -viewport.width * 0.42 + cursor.x * viewport.width * 0.06;
      const targetY = viewport.height * 0.28 + cursor.y * viewport.height * 0.04;
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        targetX,
        0.1,
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        0.1,
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[-viewport.width * 0.42, viewport.height * 0.28, 120]}
      scale={[viewport.width * 0.9, viewport.height * 0.9, 1]}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

const ParallaxScene = ({
  isSpeaking,
  onReady,
  pointerRef,
}: ParallaxSceneProps) => {
  const { viewport } = useThree();
  const scaleN = useAspect(1600, 1000, 1.05);
  const scaleW = useAspect(2200, 1000, 1.05);
  const textures = useTexture([
    bgImage,
    starsImage,
    groundImage,
    grooMainImage,
    leavesBackImage,
    leavesFrontImage,
  ]);
  const groupRef = useRef<THREE.Group>(null);
  const layersRef = useRef<any[]>([]);
  const movement = useRef(new THREE.Vector3());
  const temp = useRef(new THREE.Vector3());
  const speakingRef = useRef(!!isSpeaking);
  const readyRef = useRef(false);

  useEffect(() => {
    speakingRef.current = !!isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
    });
  }, [textures]);

  useEffect(() => {
    if (!readyRef.current) {
      readyRef.current = true;
      onReady?.();
    }
  }, [onReady, textures]);

  useEffect(() => {
    const maxOffset = 0.6;
    const handlePointer = (clientX: number, clientY: number) => {
      const x = (clientX / window.innerWidth) * 2 - 1;
      pointerRef.current = {
        x: THREE.MathUtils.clamp(x, -maxOffset, maxOffset),
        y: 0,
      };
    };

    const handleMouse = (event: MouseEvent) =>
      handlePointer(event.clientX, event.clientY);
    const handleTouch = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
      const touch = event.touches[0];
      handlePointer(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("touchmove", handleTouch);
    };
  }, []);

  const layers = useMemo<LayerConfig[]>(
      () => [
        { texture: textures[0], z: LAYER_Z.bg, factor: 0.005, scale: scaleW },
        {
          texture: textures[1],
          z: LAYER_Z.stars,
          factor: 0.005,
          scale: scaleW,
        },
        {
          texture: textures[2],
          z: LAYER_Z.ground,
          factor: 0.015,
          scale: scaleW,
        },
      {
        texture: textures[3],
        z: CHARACTER_Z,
        factor: 0.012,
        scale: scaleN,
        scaleFactor: 0.83,
        planeScale: CHARACTER_SCALE,
        offset: CHARACTER_OFFSET,
        isCharacter: true,
      },
      {
        texture: textures[4],
        z: LAYER_Z.leavesBack,
        factor: 0.03,
        scaleFactor: 1,
        planeScale: 0.97,
        wiggle: 0.6,
        scale: scaleW,
        offset: [-0.08, 0],
      },
      {
        texture: textures[5],
        z: LAYER_Z.leavesFront,
        factor: 0.04,
        scaleFactor: 1.2,
        planeScale: 0.94,
        wiggle: 1,
        scale: scaleW,
        offset: [0, 0],
      },
    ],
    [scaleN, scaleW, textures],
  );

  useFrame((state, delta) => {
    const target = pointerRef.current;
    movement.current.lerp(
      temp.current.set(target.x * 0.95, 0, 0),
      0.2,
    );

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        target.x * 4.8,
        0.2,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0,
        0.2,
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        -target.x / 7,
        0.2,
      );
    }

    if (layersRef.current[4] && layersRef.current[5]) {
      layersRef.current[4].uniforms.time.value =
        layersRef.current[5].uniforms.time.value += delta;
    }

    if (layersRef.current[3]) {
      layersRef.current[3].uniforms.factor.value = speakingRef.current
        ? 0.025
        : 0.02;
    }
  });

  return (
    <>
      <group ref={groupRef}>
        <Fireflies count={18} radius={80} colors={FIREFLY_COLORS} />
        {layers.map(
          (
            {
              scale,
              texture,
              factor,
              scaleFactor = 1,
              planeScale = 1,
              wiggle = 0,
              z,
              offset,
              isCharacter = false,
            },
            i,
          ) => {
            const scaleArray = Array.isArray(scale)
              ? scale
              : [
                  (scale as THREE.Vector3).x,
                  (scale as THREE.Vector3).y,
                  (scale as THREE.Vector3).z,
                ];
            const [sx, sy, sz] = scaleArray;
            const offsetX = (offset?.[0] ?? 0) * viewport.width;
            const offsetY = (offset?.[1] ?? 0) * viewport.height;
            return (
              <Plane
                scale={[
                  sx * planeScale,
                  sy * planeScale,
                  (sz ?? 1) * planeScale,
                ]}
                args={[1, 1, wiggle ? 10 : 1, wiggle ? 10 : 1]}
                position={[offsetX, offsetY, z]}
                key={i}
              >
                {isCharacter ? (
                  <meshBasicMaterial map={texture} transparent />
                ) : (
                  <layerMaterial
                    movement={movement.current}
                    textr={texture}
                    factor={factor}
                    ref={(el: any) => (layersRef.current[i] = el)}
                    wiggle={wiggle}
                    scale={scaleFactor}
                  />
                )}
              </Plane>
            );
          },
        )}
      </group>
      <LightLeak pointerRef={pointerRef} />
    </>
  );
};

const ParallaxEffects = ({ pointerRef }: { pointerRef: PointerRef }) => {
  const { viewport } = useThree();
  const dofRef = useRef<any>(null);
  const target: [number, number, number] = [
    CHARACTER_OFFSET[0] * viewport.width,
    CHARACTER_OFFSET[1] * viewport.height,
    CHARACTER_Z,
  ];

  useFrame(() => {
    const cursor = pointerRef.current;
    const leftFactor = THREE.MathUtils.clamp((cursor.x - 0.1) / 0.9, 0, 1);
    if (dofRef.current) {
      dofRef.current.bokehScale = 0.45 + leftFactor * 0.45;
      dofRef.current.focalLength = 0.205 - leftFactor * 0.035;
    }
  });

  return (
    <EffectComposer multisampling={0}>
      <DepthOfField
        ref={dofRef}
        target={target}
        bokehScale={0.45}
        focalLength={0.205}
      />
      <Vignette eskil={false} offset={0.2} darkness={0.8} />
    </EffectComposer>
  );
};

const ChatParallaxScene = ({ isSpeaking, onReady }: ChatParallaxSceneProps) => {
  const pointerRef = useRef({ x: 0, y: 0 });
  return (
    <Canvas
      orthographic
      camera={{ zoom: 4.6, position: [0, 0, 200], far: 300, near: 50 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Suspense fallback={null}>
        <ParallaxScene
          isSpeaking={isSpeaking}
          onReady={onReady}
          pointerRef={pointerRef}
        />
        <ParallaxEffects pointerRef={pointerRef} />
      </Suspense>
    </Canvas>
  );
};

export default ChatParallaxScene;
