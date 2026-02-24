import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleTrailProps {
    horrified: boolean;
}

export const ParticleTrail: React.FC<ParticleTrailProps> = ({ horrified }) => {
    const { viewport, mouse } = useThree();
    const particleCount = 200;

    const meshRef = useRef<THREE.InstancedMesh>(null);

    // Track particles' individual velocities, life, etc.
    const particlesInfo = useMemo(() => {
        return Array.from({ length: particleCount }).map(() => ({
            position: new THREE.Vector3(1000, 1000, 0), // hide initially
            velocity: new THREE.Vector3(0, 0, 0),
            life: 0, // 0 means dead
            maxLife: Math.random() * 0.5 + 0.5,
            scale: Math.random() * 0.5 + 0.5,
        }));
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);

    const mousePos = useRef(new THREE.Vector3());
    const previousMousePos = useRef(new THREE.Vector3());

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        // Convert normalized mouse to world coords
        mousePos.current.x = (mouse.x * viewport.width) / 2;
        mousePos.current.y = (mouse.y * viewport.height) / 2;

        const mouseVelocity = new THREE.Vector3().subVectors(mousePos.current, previousMousePos.current);
        const speed = mouseVelocity.length();

        // Spawn new particles if moving
        if (speed > 0.01) {
            let spawned = 0;
            const spawnRate = speed * 5; // how many per frame based on speed

            for (let i = 0; i < particleCount; i++) {
                if (particlesInfo[i].life <= 0 && spawned < spawnRate) {
                    particlesInfo[i].life = particlesInfo[i].maxLife;
                    particlesInfo[i].position.copy(mousePos.current);
                    particlesInfo[i].position.z = 0;

                    // burst outward from movement direction slightly
                    particlesInfo[i].velocity.set(
                        mouseVelocity.x * (Math.random() - 0.5) * 5 + (Math.random() - 0.5) * 2,
                        mouseVelocity.y * (Math.random() - 0.5) * 5 + (Math.random() - 0.5) * 2,
                        (Math.random() - 0.5) * 2
                    );
                    spawned++;
                }
            }
        }

        // Update all particles
        for (let i = 0; i < particleCount; i++) {
            const p = particlesInfo[i];
            if (p.life > 0) {
                p.life -= delta;

                // Physics
                p.position.addScaledVector(p.velocity, delta);

                // Drag
                p.velocity.multiplyScalar(0.95);

                // Gravity or floating
                p.velocity.y += (horrified ? -2 : 0.5) * delta; // float up normally, sink if horror

                // Update Matrix
                dummy.position.copy(p.position);

                const scalePhase = Math.max(0, p.life / p.maxLife);
                const currentScale = p.scale * scalePhase;
                dummy.scale.set(currentScale, currentScale, currentScale);

                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);

                // Colors
                if (meshRef.current.instanceColor) {
                    const color = new THREE.Color();
                    if (horrified) {
                        color.setHSL(0, 1, 0.2 * scalePhase); // Dark reds
                    } else {
                        // glowy blue to white
                        color.setHSL(0.6, 0.8, 0.2 + 0.8 * scalePhase);
                    }
                    meshRef.current.setColorAt(i, color);
                }
            } else {
                // Hide dead particles
                dummy.position.set(1000, 1000, 0);
                dummy.scale.set(0, 0, 0);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);
            }
        }

        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

        previousMousePos.current.copy(mousePos.current);
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, particleCount]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial
                emissive={horrified ? '#ff0000' : '#44aaff'}
                emissiveIntensity={horrified ? 2 : 5}
                toneMapped={false}
                transparent
                opacity={0.8}
                depthWrite={false}
            />
        </instancedMesh>
    );
};
