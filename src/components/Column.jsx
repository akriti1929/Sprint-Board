import React from 'react';
import TaskCard from './TaskCard';

export default function Column({ 
  id, 
  title, 
  tasks, // tasks is an array of task objects (the visible ones)
  totalCount, // total count computed from ALL tasks in this column
  totalHours, // total hours computed from ALL tasks in this column
  doneThisWeekHours, // only used if id === "Done"
  limit, 
  onDragStart, 
  onDragOver, 
  onDrop,
  isActiveMobile 
}) {
  const atCapacity = limit && totalCount >= limit;

  return (
    <div 
      className={`column ${atCapacity ? 'at-capacity' : ''} ${!isActiveMobile ? 'mobile-hidden' : 'mobile-active'}`}
      onDragOver={(e) => onDragOver(e, id)}
      onDrop={(e) => onDrop(e, id)}
    >
      <div className="column-header">
        <h2>{title}</h2>
        <div className="stats">
          {totalCount} cards &middot; {totalHours}h
          {id === 'Done' && typeof doneThisWeekHours === 'number' && (
            <span> &middot; {doneThisWeekHours}h completed this week</span>
          )}
        </div>
        {limit && (
          <div className="wip-limit">
            WIP {totalCount}/{limit}
          </div>
        )}
      </div>

      <div className="column-content">
        {tasks.map(task => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onDragStart={onDragStart} 
          />
        ))}
        <div className="drop-placeholder">Drop here</div>
      </div>
    </div>
  );
}
