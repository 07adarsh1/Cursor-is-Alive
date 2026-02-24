import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleTrailProps {
    horrified: boolean;
    intensity: number;
    currentMood: string;
}

export const ParticleTrail: React.FC<ParticleTrailProps> = ({ horrified, intensity, currentMood }) => {
    const { viewport, mouse } = useThree();
    const particleCount = 200;

    const meshRef = useRef<THREE.InstancedMesh>(null);

    const particlesInfo = useMemo(() => {
        return Array.from({ length: particleCount }).map(() => ({
            position: new THREE.Vector3(1000, 1000, 0),
            velocity: new THREE.Vector3(0, 0, 0),
            life: 0,
            maxLife: Math.random() * 0.5 + 0.5,
            scale: Math.random() * 0.5 + 0.5,
        }));
    }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const mousePos = useRef(new THREE.Vector3());
    const previousMousePos = useRef(new THREE.Vector3());
    const currentColor = useRef(new THREE.Color('#44aaff'));

    useFrame((state, delta) => {
        if (!meshRef.current) return;

        mousePos.current.x = (mouse.x * viewport.width) / 2;
        mousePos.current.y = (mouse.y * viewport.height) / 2;

        const mouseVelocity = new THREE.Vector3().subVectors(mousePos.current, previousMousePos.current);
        const speed = mouseVelocity.length();

        // Target color for trail
        const targetColor = new THREE.Color();
        if (currentMood === 'angry') targetColor.set('#ef4444');
        else if (currentMood === 'annoyed') targetColor.set('#facc15');
        else if (currentMood === 'playful') targetColor.set('#38bdf8');
        else if (currentMood === 'horror') targetColor.set('#a855f7');
        else if (currentMood === 'tired') targetColor.set('#9ca3af');
        else targetColor.set('#ffffff');

        currentColor.current.lerp(targetColor, 0.1);

        if (speed > 0.01) {
            let spawned = 0;
            const spawnRate = speed * (5 + (currentMood === 'angry' ? 10 * intensity : 0));

            for (let i = 0; i < particleCount; i++) {
                if (particlesInfo[i].life <= 0 && spawned < spawnRate) {
                    particlesInfo[i].life = particlesInfo[i].maxLife;
                    particlesInfo[i].position.copy(mousePos.current);
                    particlesInfo[i].position.z = 0;
                    particlesInfo[i].velocity.set(
                        mouseVelocity.x * (Math.random() - 0.5) * 5 + (Math.random() - 0.5) * 2,
                        mouseVelocity.y * (Math.random() - 0.5) * 5 + (Math.random() - 0.5) * 2,
                        (Math.random() - 0.5) * 2
                    );
                    spawned++;
                }
            }
        }

        for (let i = 0; i < particleCount; i++) {
            const p = particlesInfo[i];
            if (p.life > 0) {
                p.life -= delta;
                p.position.addScaledVector(p.velocity, delta);
                p.velocity.multiplyScalar(0.95);
                p.velocity.y += (horrified ? -2 : 0.5) * delta;

                dummy.position.copy(p.position);
                const scalePhase = Math.max(0, p.life / p.maxLife);
                const currentScale = p.scale * scalePhase * (1 + (currentMood === 'angry' ? intensity : 0));
                dummy.scale.set(currentScale, currentScale, currentScale);
                dummy.updateMatrix();
                meshRef.current.setMatrixAt(i, dummy.matrix);

                if (meshRef.current.instanceColor) {
                    const c = currentColor.current.clone();
                    c.multiplyScalar(0.2 + 0.8 * scalePhase);
                    meshRef.current.setColorAt(i, c);
                }
            } else {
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
                emissive={currentColor.current}
                emissiveIntensity={horrified ? 2 + 3 * intensity : 5}
                toneMapped={false}
                transparent
                opacity={0.8}
                depthWrite={false}
            />
        </instancedMesh>
    );
};
