import React from 'react';
import SceneSwitcher from './SceneSwitcher';

export default function Header({ 
  issuesFixed, 
  totalTasks, 
  canUndo, 
  canRedo, 
  onUndo, 
  onRedo, 
  onReset,
  theme,
  onToggleTheme,
  scene,
  onSceneChange,
  onOpenDna
}) {
  return (
    <header className="app-header">
      <div className="branding">
        <h1>SPRINT 01 <span className="subtitle">&mdash; Sprint Control Center</span></h1>
      </div>
      
      <div className="header-actions">
        <button className="data-health sprint-dna-btn" onClick={onOpenDna} aria-label="Open Sprint DNA">
          ◈ Sprint DNA
        </button>

        <div className="data-health" title={`${totalTasks - issuesFixed} records healthy`}>
          <span className="health-dot"></span>
          {issuesFixed} issues fixed &middot; {totalTasks} tasks loaded
        </div>
        
        <div className="history-controls">
          <SceneSwitcher currentScene={scene} onSceneChange={onSceneChange} />
          
          <button 
            onClick={onToggleTheme} 
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="theme-toggle-btn"
          >
            {theme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>
          <button onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
            &#x21BA; Undo
          </button>
          <button onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
            &#x21BB; Redo
          </button>
          <button onClick={onReset} className="reset-btn">
            Reset
          </button>
        </div>
      </div>
    </header>
  );
}
