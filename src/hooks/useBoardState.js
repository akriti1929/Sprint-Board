import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'appzeto-sprint-board';
const COLUMNS = ["Backlog", "In Progress", "Review", "Done"];

export function createInitialBoard(cleanedTasks) {
  const board = { "Backlog": [], "In Progress": [], "Review": [], "Done": [] };
  const tasksById = {};

  cleanedTasks.forEach(task => {
    board[task.status].push(task.id);
    tasksById[task.id] = task;
  });

  return { board, tasksById };
}

export function useBoardState(initialTasks) {
  const [tasksById, setTasksById] = useState({});
  const [board, setBoard] = useState({ "Backlog": [], "In Progress": [], "Review": [], "Done": [] });
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [boardError, setBoardError] = useState(null);

  // Initialize from localStorage or fallback to initialTasks
  useEffect(() => {
    const { board: initialBoard, tasksById: initialTasksById } = createInitialBoard(initialTasks);

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.board && parsed.tasksById) {
          const b = parsed.board;
          let isValid = true;
          let totalCount = 0;
          
          // Structural and count validation
          for (const col of COLUMNS) {
            if (!Array.isArray(b[col])) {
              isValid = false;
              break;
            }
            totalCount += b[col].length;
          }

          if (isValid && totalCount !== initialTasks.length) {
            isValid = false;
          }

          // ID integrity validation
          if (isValid) {
            for (const col of COLUMNS) {
              for (const id of b[col]) {
                if (!initialTasksById[id]) {
                  isValid = false;
                  break;
                }
              }
              if (!isValid) break;
            }
          }

          if (isValid) {
            // Merge validated board layout with clean initial tasks 
            // to ensure data repair logic from Phase 1 remains authoritative
            const mergedTasksById = { ...initialTasksById };
            for (const col of COLUMNS) {
              b[col].forEach(id => {
                if (mergedTasksById[id]) {
                  mergedTasksById[id].status = col;
                  // Preserve completion date if previously saved
                  if (parsed.tasksById[id] && parsed.tasksById[id].completedDate) {
                     mergedTasksById[id].completedDate = parsed.tasksById[id].completedDate;
                  }
                }
              });
            }

            setBoard(b);
            setTasksById(mergedTasksById);
            return;
          }
        }
      } catch (e) {
        console.error("Failed to parse localStorage", e);
      }
    }
    
    // Fallback to fresh board if corrupted, missing, or mismatched
    setBoard(initialBoard);
    setTasksById(initialTasksById);
  }, [initialTasks]);

  // Save to localStorage whenever board or tasksById change
  useEffect(() => {
    // Basic debounce could be added here if needed, but direct save is fine for now
    if (Object.keys(tasksById).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ board, tasksById }));
    }
  }, [board, tasksById]);

  const saveHistory = useCallback(() => {
    setHistory(prev => {
      // Strict deep copy to prevent any mutation leakage
      const snapshot = {
        "Backlog": [...board["Backlog"]],
        "In Progress": [...board["In Progress"]],
        "Review": [...board["Review"]],
        "Done": [...board["Done"]]
      };
      const newHistory = [...prev, snapshot];
      if (newHistory.length > 30) return newHistory.slice(-30);
      return newHistory;
    });
    setFuture([]); // Clear future on new action
  }, [board]);

  const moveTask = useCallback((taskId, fromCol, toCol, targetIndex = -1) => {
    if (fromCol === toCol && targetIndex === -1) return; // No-op
    
    // Check WIP limits
    if (fromCol !== toCol) {
      if (toCol === "In Progress" && board["In Progress"].length >= 5) {
        setBoardError("In Progress is full — maximum 5 cards.");
        setTimeout(() => setBoardError(null), 3000);
        return false;
      }
      if (toCol === "Review" && board["Review"].length >= 3) {
        setBoardError("Review is full — maximum 3 cards.");
        setTimeout(() => setBoardError(null), 3000);
        return false;
      }
    }

    saveHistory();

    setBoard(prev => {
      const newBoard = { ...prev };
      newBoard[fromCol] = [...prev[fromCol]];
      newBoard[toCol] = [...prev[toCol]];

      // Remove from source
      const sourceIndex = newBoard[fromCol].indexOf(taskId);
      if (sourceIndex > -1) {
        newBoard[fromCol].splice(sourceIndex, 1);
      }

      // Insert at target
      if (targetIndex === -1) {
        newBoard[toCol].push(taskId); // append to end
      } else {
        // If same column and we removed from before the target, decrement index
        let insertIndex = targetIndex;
        if (fromCol === toCol && sourceIndex < targetIndex) {
          insertIndex -= 1;
        }
        newBoard[toCol].splice(insertIndex, 0, taskId);
      }

      return newBoard;
    });

    // Update the task status in the tasksById dictionary
    if (fromCol !== toCol) {
      setTasksById(prev => ({
        ...prev,
        [taskId]: {
          ...prev[taskId],
          status: toCol,
          // Update completedDate if moving to/from Done
          completedDate: toCol === "Done" ? new Date().toISOString() : (fromCol === "Done" ? null : prev[taskId].completedDate)
        }
      }));
    }

    return true;
  }, [board, saveHistory]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const prevBoard = history[history.length - 1];
    
    // Deep copy current board for the future stack
    const snapshot = {
      "Backlog": [...board["Backlog"]],
      "In Progress": [...board["In Progress"]],
      "Review": [...board["Review"]],
      "Done": [...board["Done"]]
    };
    
    setFuture(prev => [snapshot, ...prev]);
    setBoard(prevBoard);
    setHistory(prev => prev.slice(0, -1));
    
    // We also need to update task statuses based on the board, but tasksById 
    // doesn't have a history stack. Since we need to restore status strings:
    setTasksById(prev => {
      const newTasks = { ...prev };
      for (const col of COLUMNS) {
        prevBoard[col].forEach(id => {
          if (newTasks[id].status !== col) {
            newTasks[id] = { ...newTasks[id], status: col };
          }
        });
      }
      return newTasks;
    });
  }, [board, history]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const nextBoard = future[0];

    // Deep copy current board for the history stack
    const snapshot = {
      "Backlog": [...board["Backlog"]],
      "In Progress": [...board["In Progress"]],
      "Review": [...board["Review"]],
      "Done": [...board["Done"]]
    };

    setHistory(prev => [...prev, snapshot]);
    setBoard(nextBoard);
    setFuture(prev => prev.slice(1));

    // Update statuses
    setTasksById(prev => {
      const newTasks = { ...prev };
      for (const col of COLUMNS) {
        nextBoard[col].forEach(id => {
          if (newTasks[id].status !== col) {
            newTasks[id] = { ...newTasks[id], status: col };
          }
        });
      }
      return newTasks;
    });
  }, [board, future]);

  const resetBoard = useCallback(() => {
    const { board: initialBoard, tasksById: initialTasksById } = createInitialBoard(initialTasks);
    setBoard(initialBoard);
    setTasksById(initialTasksById);
    setHistory([]);
    setFuture([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ board: initialBoard, tasksById: initialTasksById }));
  }, [initialTasks]);

  return {
    tasksById,
    board,
    moveTask,
    undo,
    redo,
    resetBoard,
    canUndo: history.length > 0,
    canRedo: future.length > 0,
    boardError
  };
}
