
import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import DotGrid from './components/DotGrid';
import Controls from './components/Controls';
import { GridControls } from './types';

const App: React.FC = () => {
  const [controls, setControls] = useState<GridControls>({
    density: 40,
    baseColor: '#00e5ff',
    radius: 5,
    elevation: 3,
    dotSize: 0.4,
    shimmerSpeed: 1.0,
    backgroundColor: '#000000'
  });

  return (
    <div 
      className="relative w-full h-full transition-colors duration-500 ease-in-out" 
      style={{ backgroundColor: controls.backgroundColor }}
    >
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
          <Suspense fallback={null}>
            <DotGrid controls={controls} />
          </Suspense>
        </Canvas>
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
        <div className="text-center mix-blend-difference">
          <h1 className="text-8xl md:text-9xl font-black text-white tracking-tighter animate-pulse">
            Hi Hello
          </h1>
          <p className="mt-4 text-xl text-gray-300 font-light tracking-widest uppercase opacity-80">
            Interactive Shader System
          </p>
        </div>
      </div>

      {/* Controls - Enable pointer events for the panel */}
      <div className="pointer-events-auto">
        <Controls controls={controls} setControls={setControls} />
      </div>

      {/* Instructions */}
      <div className="absolute top-6 right-6 pointer-events-none text-right mix-blend-difference">
         <p className="text-xs text-white/60 uppercase tracking-widest mb-1">Move cursor to elevate</p>
         <p className="text-xs text-white/60 uppercase tracking-widest">Adjust settings below</p>
      </div>
    </div>
  );
};

export default App;