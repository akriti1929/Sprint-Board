import React from 'react';
import Column from './Column';

export default function Board({ 
  board, 
  tasksById, 
  visibleTasks, 
  onMoveTask,
  activeMobileColumn,
  isMobile
}) {
  const COLUMNS = [
    { id: "Backlog", title: "Backlog", limit: null },
    { id: "In Progress", title: "In Progress", limit: 5 },
    { id: "Review", title: "Review", limit: 3 },
    { id: "Done", title: "Done", limit: null },
  ];

  const handleDragStart = (e, id, from) => {
    e.dataTransfer.setData('taskId', id);
    e.dataTransfer.setData('from', from);
    // Needed for Firefox
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = 'move';
    const columnContent = e.currentTarget.querySelector('.column-content');
    if (columnContent) {
      columnContent.classList.add('drag-over');
    }
  };

  const handleDrop = (e, to) => {
    e.preventDefault();
    const columnContent = e.currentTarget.querySelector('.column-content');
    if (columnContent) {
      columnContent.classList.remove('drag-over');
    }

    const taskId = e.dataTransfer.getData('taskId');
    const from = e.dataTransfer.getData('from');
    
    if (taskId && from) {
      // Find the target task by looking at the closest visible card
      const cards = Array.from(e.currentTarget.querySelectorAll('.task-card:not(.dragging)'));
      const y = e.clientY;
      
      let targetTaskId = null;
      let found = false;

      for (let i = 0; i < cards.length; i++) {
        const rect = cards[i].getBoundingClientRect();
        if (y < rect.top + rect.height / 2) {
          targetTaskId = cards[i].getAttribute('data-task-id');
          found = true;
          break;
        }
      }
      
      let targetIndex = -1;
      const fullColumnArray = board[to] || [];
      
      if (found && targetTaskId) {
         const absoluteIndex = fullColumnArray.indexOf(targetTaskId);
         targetIndex = absoluteIndex !== -1 ? absoluteIndex : fullColumnArray.length;
      } else {
         // Dropped at the very bottom of the visible list
         targetIndex = fullColumnArray.length;
      }
      
      onMoveTask(taskId, from, to, targetIndex);
    }
  };

  // Helper to calculate "done this week" hours
  const calculateDoneThisWeek = () => {
    const today = new Date();
    // Start of current week (Monday)
    const day = today.getDay() || 7; 
    const monday = new Date(today);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - day + 1);

    let sum = 0;
    board["Done"].forEach(id => {
      const task = tasksById[id];
      if (task.completedDate) {
        const completed = new Date(task.completedDate);
        if (completed >= monday) {
          sum += task.estimateHours;
        }
      }
    });
    return sum;
  };

  // Remove drag-over class if user leaves column
  const handleDragLeave = (e) => {
    if (e.target.classList.contains('column')) {
      const columnContent = e.target.querySelector('.column-content');
      if (columnContent) columnContent.classList.remove('drag-over');
    }
  };

  return (
    <div 
      className="board-container"
      onDragLeave={handleDragLeave}
    >
      {COLUMNS.map(col => {
        const isActiveMobile = !isMobile || activeMobileColumn === col.id;
        
        const allTaskIds = board[col.id] || [];
        const totalCount = allTaskIds.length;
        const totalHours = allTaskIds.reduce((sum, id) => sum + (tasksById[id]?.estimateHours || 0), 0);
        
        // Filter tasks to only visible ones for rendering
        const visibleTaskIds = allTaskIds.filter(id => visibleTasks.has(id));
        const tasksToRender = visibleTaskIds.map(id => tasksById[id]);
        
        let doneHours = undefined;
        if (col.id === "Done") {
          doneHours = calculateDoneThisWeek();
        }

        return (
          <Column
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={tasksToRender}
            totalCount={totalCount}
            totalHours={totalHours}
            doneThisWeekHours={doneHours}
            limit={col.limit}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            isActiveMobile={isActiveMobile}
          />
        );
      })}
    </div>
  );
}
