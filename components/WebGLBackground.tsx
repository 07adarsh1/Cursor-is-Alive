import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { ParticleTrail } from './ParticleTrail';

interface WebGLProps {
    horrified: boolean;
}

const InteractiveGeometries = ({ horrified }: { horrified: boolean }) => {
    const group = useRef<THREE.Group>(null);
    const count = 30; // Number of floating geoms

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const meshRef = useRef<THREE.InstancedMesh>(null);

    const particles = useMemo(() => {
        return Array.from({ length: count }).map(() => ({
            position: new THREE.Vector3(
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 10 - 5
            ),
            rotation: new THREE.Euler(Math.random(), Math.random(), Math.random()),
            spin: new THREE.Vector3(
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02,
                (Math.random() - 0.5) * 0.02
            ),
            scale: Math.random() * 0.5 + 0.2
        }));
    }, []);

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        // Animate all instanced meshes
        particles.forEach((p, i) => {
            // Rotation
            p.rotation.x += p.spin.x;
            p.rotation.y += p.spin.y;
            p.rotation.z += p.spin.z;

            // Floating movement
            p.position.y += Math.sin(state.clock.elapsedTime + i) * 0.005;

            dummy.position.copy(p.position);
            dummy.rotation.copy(p.rotation);
            dummy.scale.set(p.scale, p.scale, p.scale);

            // Mouse interaction repulsive force
            const mouseWorld = new THREE.Vector3(
                (state.pointer.x * state.viewport.width) / 2,
                (state.pointer.y * state.viewport.height) / 2,
                0
            );

            const distance = dummy.position.distanceTo(mouseWorld);
            if (distance < 3) {
                const force = new THREE.Vector3().subVectors(dummy.position, mouseWorld).normalize();
                dummy.position.addScaledVector(force, Math.min((3 - distance) * 0.1, 0.5));
            }

            dummy.updateMatrix();
            meshRef.current?.setMatrixAt(i, dummy.matrix);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;

        // Parallax
        if (group.current) {
            group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.1, 0.05);
            group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, state.pointer.x * 0.1, 0.05);
        }
    });

    return (
        <group ref={group}>
            <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                    color={horrified ? '#220000' : '#222222'}
                    wireframe={!horrified}
                    transparent
                    opacity={0.3}
                />
            </instancedMesh>
        </group>
    );
};

export const WebGLBackground: React.FC<WebGLProps> = ({ horrified }) => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none">
            <Canvas
                camera={{ position: [0, 0, 10], fov: 60 }}
                gl={{ powerPreference: 'high-performance', alpha: true, antialias: false, stencil: false, depth: false }}
                dpr={[1, 2]} // limit pixel ratio for performance
            >
                <ambientLight intensity={0.2} />
                <directionalLight position={[0, 0, 5]} intensity={0.5} color={horrified ? '#ff0000' : '#ffffff'} />

                <InteractiveGeometries horrified={horrified} />
                <ParticleTrail horrified={horrified} />

                {horrified ? (
                    <EffectComposer>
                        <Bloom luminanceThreshold={0.5} mipmapBlur={true} intensity={1.5} />
                        <Noise opacity={0.3} />
                    </EffectComposer>
                ) : (
                    <EffectComposer>
                        <Bloom luminanceThreshold={0.5} mipmapBlur={true} intensity={1.5} />
                    </EffectComposer>
                )}
            </Canvas>
        </div>
    );
};
