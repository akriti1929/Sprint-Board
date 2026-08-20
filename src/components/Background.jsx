import React from 'react';

export default function Background({ scene }) {
  return (
    <div className="digital-environment">
      {/* 1. Aurora Flow */}
      <div className={`scene-layer aurora-layer ${scene === 'aurora' ? 'active' : ''}`}>
        <div className="aurora-flow-element aurora-1"></div>
        <div className="aurora-flow-element aurora-2"></div>
        <div className="aurora-flow-element aurora-3"></div>
      </div>

      {/* 2. Orbital Space */}
      <div className={`scene-layer orbital-layer ${scene === 'orbital' ? 'active' : ''}`}>
        <div className="orbital-ring ring-1">
          <div className="orbital-sphere sphere-1"></div>
          <div className="orbital-sphere sphere-2"></div>
        </div>
        <div className="orbital-ring ring-2">
          <div className="orbital-sphere sphere-3"></div>
        </div>
      </div>

      {/* 3. Liquid Glass */}
      <div className={`scene-layer liquid-layer ${scene === 'liquid' ? 'active' : ''}`}>
        <div className="liquid-glass-container">
          <div className="liquid-blob blob-1"></div>
          <div className="liquid-blob blob-2"></div>
        </div>
      </div>
    </div>
  );
}
