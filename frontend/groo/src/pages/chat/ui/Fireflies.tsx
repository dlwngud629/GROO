import * as THREE from 'three';
import React, { useRef, useMemo } from 'react';
import { extend, useFrame } from '@react-three/fiber';
import * as meshline from 'meshline';

extend(meshline as any);

const r = () => Math.max(0.2, Math.random());

interface FatlineProps {
    curve: THREE.Vector3[];
    width?: number;
    color: string;
}

function Fatline({ curve, width, color }: FatlineProps) {
    const material = useRef<any>(null);
    const offsetRef = useRef(0);
    useFrame((state) => {
        if (material.current) {
            const elapsed = state.clock.elapsedTime;
            const target = -elapsed * 0.004;
            const diff = target - offsetRef.current;
            const step = THREE.MathUtils.clamp(diff, -0.0008, 0.0008);
            offsetRef.current += step;
            material.current.uniforms.dashOffset.value = offsetRef.current;
        }
    });

    return (
        <mesh>
            {/* @ts-ignore */}
            <meshLineGeometry points={curve} />
            {/* @ts-ignore */}
            <meshLineMaterial
                ref={material}
                transparent
                lineWidth={0.01}
                color={color}
                dashArray={0.1}
                dashRatio={0.99}
            />
        </mesh>
    );
}

interface FirefliesProps {
    count: number;
    colors: string[];
    radius?: number;
}

export default function Fireflies({ count, colors, radius = 10 }: FirefliesProps) {
    const lines = useMemo(
        () =>
            new Array(count).fill(0).map((_, index) => {
                const pos = new THREE.Vector3(Math.sin(0) * radius * r(), Math.cos(0) * radius * r(), 0);
                const points = new Array(30).fill(0).map((_, index) => {
                    const angle = (index / 20) * Math.PI * 2;
                    return pos.add(new THREE.Vector3(Math.sin(angle) * radius * r(), Math.cos(angle) * radius * r(), 0)).clone();
                });
                const curve = new THREE.CatmullRomCurve3(points).getPoints(100);
                return {
                    color: colors[Math.floor(colors.length * Math.random())],
                    curve,
                };
            }),
        [count, radius, colors]
    );

    return (
        <group position={[-radius * 2, -radius, 0]}>
            {lines.map((props, index) => (
                <Fatline key={index} {...props} />
            ))}
        </group>
    );
}


