import React from 'react';

export default function SceneSwitcher({ currentScene, onSceneChange }) {
  const scenes = [
    { id: 'aurora', label: 'Aurora Flow' },
    { id: 'orbital', label: 'Orbital Space' },
    { id: 'liquid', label: 'Liquid Glass' }
  ];

  return (
    <div className="scene-switcher">
      {scenes.map(scene => (
        <button
          key={scene.id}
          className={`scene-btn ${currentScene === scene.id ? 'active' : ''}`}
          onClick={() => onSceneChange(scene.id)}
          title={`Switch to ${scene.label}`}
        >
          {scene.label}
        </button>
      ))}
    </div>
  );
}
