import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ParticleTrail } from './ParticleTrail';

interface WebGLProps {
    horrified: boolean;
    intensity: number;
    currentMood: string;
}

const InteractiveGeometries = ({ horrified, intensity, currentMood }: WebGLProps) => {
    const group = useRef<THREE.Group>(null);
    const count = 30;

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const meshRef = useRef<THREE.InstancedMesh>(null);

    const particles = useMemo(() => {
        return Array.from({ length: count }).map(() => ({
            position: new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 10 - 5),
            rotation: new THREE.Euler(Math.random(), Math.random(), Math.random()),
            spin: new THREE.Vector3((Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02),
            scale: Math.random() * 0.5 + 0.2
        }));
    }, []);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        particles.forEach((p, i) => {
            p.rotation.x += p.spin.x * (1 + (currentMood === 'angry' ? intensity * 5 : 0));
            p.rotation.y += p.spin.y;
            p.rotation.z += p.spin.z;
            p.position.y += Math.sin(state.clock.elapsedTime + i) * 0.005;

            dummy.position.copy(p.position);
            dummy.rotation.copy(p.rotation);
            dummy.scale.set(p.scale, p.scale, p.scale);

            const mouseWorld = new THREE.Vector3((state.pointer.x * state.viewport.width) / 2, (state.pointer.y * state.viewport.height) / 2, 0);
            const distance = dummy.position.distanceTo(mouseWorld);
            const repulsionRadius = 3 + (currentMood === 'angry' ? 2 * intensity : 0);

            if (distance < repulsionRadius) {
                const force = new THREE.Vector3().subVectors(dummy.position, mouseWorld).normalize();
                dummy.position.addScaledVector(force, Math.min((repulsionRadius - distance) * 0.1, 0.5));
            }

            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
        if (group.current) {
            group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.1, 0.05);
            group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.1, 0.05);
        }
    });

    return (
        <group ref={group}>
            <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial color={horrified ? '#1e1b4b' : '#222222'} wireframe={!horrified} transparent opacity={0.3} />
            </instancedMesh>
        </group>
    );
};

export const WebGLBackground: React.FC<WebGLProps> = ({ horrified, intensity, currentMood }) => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 10], fov: 60 }} gl={{ powerPreference: 'high-performance', alpha: true, antialias: false, stencil: false, depth: false }} dpr={[1, 2]}>
                <ambientLight intensity={0.2} />
                <directionalLight position={[0, 0, 5]} intensity={0.5} color={horrified ? '#a855f7' : '#ffffff'} />
                <InteractiveGeometries horrified={horrified} intensity={intensity} currentMood={currentMood} />
                <ParticleTrail horrified={horrified} intensity={intensity} currentMood={currentMood} />
                <EffectComposer>
                    <Bloom luminanceThreshold={0.5} mipmapBlur intensity={horrified ? 1.5 + intensity * 2 : 1.5} />
                    {horrified ? (
                        <Noise opacity={0.3 + intensity * 0.4} />
                    ) : (
                        <></>
                    )}
                </EffectComposer>
            </Canvas>
        </div>
    );
};
