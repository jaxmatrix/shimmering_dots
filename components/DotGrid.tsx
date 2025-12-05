
import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DotGridProps } from '../types';

// Vertex Shader
const vertexShader = `
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uRadius;
  uniform float uElevation;
  uniform float uSpeed;
  
  attribute float aRandom;
  
  varying float vAlpha;
  varying vec2 vUv;

  void main() {
    vUv = uv;

    // Instance position in Object Space
    // Note: instanceMatrix attribute is automatically added by Three.js for InstancedMesh
    vec3 instancePos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
    
    // Convert instance position to World Space to compare with uMouse (which is in World Space)
    // modelMatrix handles the mesh's position in the world
    vec4 worldPos = modelMatrix * vec4(instancePos, 1.0);

    // Calculate distance from mouse to the instance center (in World XY plane)
    float d = distance(worldPos.xy, uMouse.xy);
    
    // Calculate interaction influence (smooth falloff)
    float influence = 1.0 - smoothstep(0.0, uRadius, d);
    
    // Displace Z based on influence
    // We displace in Object Space relative to the instance
    vec3 newInstancePos = instancePos;
    newInstancePos.z += influence * uElevation;
    
    // Random shimmer effect
    // We use a combination of time and the random attribute to create independent flickering
    // uSpeed multiplies the base calculation to speed up or slow down
    float flickerSpeed = (5.0 + (aRandom * 10.0)) * uSpeed;
    float flickerPhase = aRandom * 100.0;
    float flicker = sin(uTime * flickerSpeed + flickerPhase);
    
    // Map -1..1 to 0..1
    flicker = flicker * 0.5 + 0.5;
    
    // Pass alpha to fragment
    // Base alpha (0.2) + flicker intensity (up to 0.5) + influence boost (up to 0.3)
    vAlpha = 0.2 + (flicker * 0.5) + (influence * 0.3);
    
    // Standard transformation
    vec3 transformed = position + newInstancePos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

// Fragment Shader
const fragmentShader = `
  uniform vec3 uColor;
  
  varying float vAlpha;
  varying vec2 vUv;

  void main() {
    // Create a circular shape from the quad
    vec2 center = vec2(0.5, 0.5);
    float dist = distance(vUv, center);
    
    // Sharp circle edge
    float delta = 0.05;
    float alpha = 1.0 - smoothstep(0.5 - delta, 0.5, dist);
    
    // Combine shape alpha with calculated intensity alpha
    gl_FragColor = vec4(uColor, alpha * vAlpha);
  }
`;

const DotGrid: React.FC<DotGridProps> = ({ controls }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport, pointer } = useThree();

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Calculate grid count and positions
  const { positions, randoms, geometryArgs } = useMemo(() => {
    // Density represents dots per row roughly, or we can use it to determine spacing
    const realCols = Math.max(2, Math.floor(controls.density)); 
    const realSpacing = viewport.width / realCols;
    const realRows = Math.ceil(viewport.height / realSpacing);
    const totalCount = realCols * realRows;
    
    const newRandoms = new Float32Array(totalCount);
    const positions = new Array(totalCount);
    
    const startX = -viewport.width / 2 + realSpacing / 2;
    const startY = -viewport.height / 2 + realSpacing / 2;

    for (let i = 0; i < totalCount; i++) {
      newRandoms[i] = Math.random();
      
      const col = i % realCols;
      const row = Math.floor(i / realCols);
      
      const x = startX + col * realSpacing;
      const y = startY + row * realSpacing;
      const z = 0;
      
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      positions[i] = dummy.matrix.clone();
    }
    
    // Calculate size based on spacing and controls
    // controls.dotSize acts as a multiplier relative to the grid cell size
    const size = realSpacing * controls.dotSize;

    return { 
      randoms: newRandoms, 
      positions,
      geometryArgs: [size, size] as [number, number]
    };
  }, [controls.density, controls.dotSize, viewport.width, viewport.height, dummy]);

  // Use layout effect to position instances immediately after mount
  useLayoutEffect(() => {
    if (meshRef.current) {
      positions.forEach((matrix, i) => {
        meshRef.current!.setMatrixAt(i, matrix);
      });
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [positions]);

  // Animation Loop
  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      
      const mouseWorld = new THREE.Vector3(
        pointer.x * viewport.width / 2,
        pointer.y * viewport.height / 2,
        0
      );
      
      materialRef.current.uniforms.uMouse.value = mouseWorld;
      materialRef.current.uniforms.uRadius.value = controls.radius;
      materialRef.current.uniforms.uElevation.value = controls.elevation;
      materialRef.current.uniforms.uSpeed.value = controls.shimmerSpeed;
      materialRef.current.uniforms.uColor.value = new THREE.Color(controls.baseColor);
    }
  });

  return (
    // Keying the instancedMesh with length and dotSize ensures it completely remounts when these change
    // This prevents attribute desync and ensures smooth updates
    <instancedMesh 
      key={`grid-${positions.length}-${controls.dotSize}`}
      ref={meshRef} 
      args={[undefined, undefined, positions.length]}
    >
      <planeGeometry args={geometryArgs}>
        {/* Important: Attributes must be children of geometry to attach correctly */}
        <instancedBufferAttribute 
          attach="attributes-aRandom" 
          args={[randoms, 1]} 
        />
      </planeGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector3() },
          uRadius: { value: controls.radius },
          uElevation: { value: controls.elevation },
          uSpeed: { value: controls.shimmerSpeed },
          uColor: { value: new THREE.Color(controls.baseColor) }
        }}
        transparent
        depthWrite={false}
      />
    </instancedMesh>
  );
};

export default DotGrid;
