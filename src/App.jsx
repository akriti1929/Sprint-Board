import { useState, useEffect, useMemo } from 'react'
import Header from './components/Header'
import Background from './components/Background'
import SprintDNA from './components/SprintDNA'
import FilterBar from './components/FilterBar'
import MobileTabs from './components/MobileTabs'
import Board from './components/Board'
import { useBoardState } from './hooks/useBoardState'
import { useFilters } from './hooks/useFilters'
import { cleanTasks } from './utils/dataCleaner'
import './index.css'

function App() {
  const [initialData, setInitialData] = useState({ tasks: [], issuesFixed: 0, totalTasks: 0 });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  const [activeMobileColumn, setActiveMobileColumn] = useState("Backlog");
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('appzeto-theme') || 'dark';
  });
  const [scene, setScene] = useState(() => {
    return localStorage.getItem('appzeto-scene') || 'aurora';
  });
  const [dnaOpen, setDnaOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-scene', scene);
    localStorage.setItem('appzeto-theme', theme);
    localStorage.setItem('appzeto-scene', scene);
  }, [theme, scene]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load and clean data on mount
  useEffect(() => {
    fetch('/tasks.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load tasks.json');
        return res.json();
      })
      .then(rawData => {
        const { tasks, issuesFixed } = cleanTasks(rawData);
        setInitialData({
          tasks,
          issuesFixed,
          totalTasks: tasks.length
        });
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Handle responsive layout
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const {
    tasksById,
    board,
    moveTask,
    undo,
    redo,
    resetBoard,
    canUndo,
    canRedo,
    boardError
  } = useBoardState(initialData.tasks);

  const {
    searchTerm,
    setSearchTerm,
    selectedAssignees,
    setSelectedAssignees,
    overdueOnly,
    setOverdueOnly,
    allAssignees,
    isTaskVisible
  } = useFilters(tasksById, board);

  // Global Keyboard shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Do not hijack if typing in an input
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT')) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Compute visible tasks
  const visibleTasks = useMemo(() => {
    const visible = new Set();
    Object.keys(tasksById).forEach(id => {
      if (isTaskVisible(id)) visible.add(id);
    });
    return visible;
  }, [tasksById, isTaskVisible]);

  if (loading) {
    return <div className="app-container"><div className="app-content">Loading Data...</div></div>;
  }

  if (error) {
    return <div className="app-container"><div className="app-content">Error: {error}</div></div>;
  }

  return (
    <div className="app-container">
      <Background scene={scene} />

      <div className="app-content">
        <Header 
          issuesFixed={initialData.issuesFixed}
          totalTasks={initialData.totalTasks}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          onReset={resetBoard}
          theme={theme}
          onToggleTheme={toggleTheme}
          scene={scene}
          onSceneChange={setScene}
          onOpenDna={() => setDnaOpen(true)}
        />
        
        <FilterBar 
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          allAssignees={allAssignees}
          selectedAssignees={selectedAssignees}
          setSelectedAssignees={setSelectedAssignees}
          overdueOnly={overdueOnly}
          setOverdueOnly={setOverdueOnly}
        />

        {isMobile && (
          <MobileTabs 
            activeTab={activeMobileColumn} 
            setActiveTab={setActiveMobileColumn} 
          />
        )}

        <Board 
          board={board}
          tasksById={tasksById}
          visibleTasks={visibleTasks}
          onMoveTask={moveTask}
          activeMobileColumn={activeMobileColumn}
          isMobile={isMobile}
        />

        {boardError && (
          <div className="toast-notification">
            {boardError}
          </div>
        )}
      </div>

      <SprintDNA 
        isOpen={dnaOpen} 
        onClose={() => setDnaOpen(false)} 
        board={board} 
        tasksById={tasksById} 
      />
    </div>
  )
}

export default App
