
import React from 'react';
import { GridControls } from '../types';

interface ControlsProps {
  controls: GridControls;
  setControls: React.Dispatch<React.SetStateAction<GridControls>>;
}

const Controls: React.FC<ControlsProps> = ({ controls, setControls }) => {
  const handleChange = (key: keyof GridControls, value: number | string) => {
    setControls(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="absolute bottom-6 left-6 p-6 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 text-white shadow-2xl w-80 z-10 transition-all hover:bg-black/70 max-h-[80vh] overflow-y-auto">
      <h3 className="text-lg font-bold mb-4 text-gray-200 border-b border-gray-700 pb-2">Grid Controls</h3>
      
      {/* Density Control */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <label className="text-xs font-medium text-gray-400">Density (Dots X)</label>
          <span className="text-xs text-gray-300">{controls.density}</span>
        </div>
        <input
          type="range"
          min="10"
          max="100"
          step="1"
          value={controls.density}
          onChange={(e) => handleChange('density', parseInt(e.target.value))}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
      </div>

      {/* Radius Control */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <label className="text-xs font-medium text-gray-400">Interaction Radius</label>
          <span className="text-xs text-gray-300">{controls.radius}</span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          step="0.5"
          value={controls.radius}
          onChange={(e) => handleChange('radius', parseFloat(e.target.value))}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
        />
      </div>

      {/* Elevation Control */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <label className="text-xs font-medium text-gray-400">Elevation Height</label>
          <span className="text-xs text-gray-300">{controls.elevation}</span>
        </div>
        <input
          type="range"
          min="0"
          max="10"
          step="0.5"
          value={controls.elevation}
          onChange={(e) => handleChange('elevation', parseFloat(e.target.value))}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
        />
      </div>

      {/* Dot Size Control */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <label className="text-xs font-medium text-gray-400">Dot Size</label>
          <span className="text-xs text-gray-300">{controls.dotSize.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="2.0"
          step="0.1"
          value={controls.dotSize}
          onChange={(e) => handleChange('dotSize', parseFloat(e.target.value))}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
        />
      </div>

      {/* Shimmer Speed Control */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <label className="text-xs font-medium text-gray-400">Shimmer Speed</label>
          <span className="text-xs text-gray-300">{controls.shimmerSpeed.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0"
          max="5"
          step="0.1"
          value={controls.shimmerSpeed}
          onChange={(e) => handleChange('shimmerSpeed', parseFloat(e.target.value))}
          className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Dot Color Control */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2">Dot Color</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={controls.baseColor}
              onChange={(e) => handleChange('baseColor', e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
            />
            <span className="text-xs text-gray-300 uppercase">{controls.baseColor}</span>
          </div>
        </div>

        {/* Background Color Control */}
        <div>
          <label className="block text-xs font-medium text-gray-400 mb-2">Bg Color</label>
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={controls.backgroundColor}
              onChange={(e) => handleChange('backgroundColor', e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border-none bg-transparent"
            />
            <span className="text-xs text-gray-300 uppercase">{controls.backgroundColor}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;