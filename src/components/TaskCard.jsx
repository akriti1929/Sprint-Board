import React, { useRef, useState, useEffect } from 'react';

export default function TaskCard({ task, onDragStart }) {
  const cardRef = useRef(null);
  const [tiltStyle, setTiltStyle] = useState({});

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (approx ±3 degrees)
    const rotateX = ((y / rect.height) - 0.5) * -6;
    const rotateY = ((x / rect.width) - 0.5) * 6;
    
    // Dynamic shadow opposite to tilt
    const shadowX = ((x / rect.width) - 0.5) * -10;
    const shadowY = ((y / rect.height) - 0.5) * -10;

    setTiltStyle({
      transform: `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(12px) scale(1.015)`,
      boxShadow: `${shadowX}px ${shadowY + 8}px 25px rgba(0,0,0,0.5)`,
      transition: 'none'
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      transition: 'transform 0.2s ease-out, box-shadow 0.2s ease-out'
    });
  };

  return (
    <div 
      className={`task-card ${task.status === 'Done' ? 'done' : ''}`}
      draggable="true"
      data-task-id={task.id}
      onDragStart={(e) => {
        onDragStart(e, task.id, task.status);
        setTimeout(() => { e.target.classList.add('dragging') }, 0);
      }}
      onDragEnd={(e) => {
        e.target.classList.remove('dragging');
      }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
    >
      <div className="card-header">
        <span className="task-id">{task.id}</span>
        {task.statusWarning && (
          <span className="warning-badge" title="Invalid status repaired.">&#9888;</span>
        )}
      </div>
      
      <h3 className="task-title">{task.title}</h3>
      <p className="task-desc">{task.description}</p>
      
      <div className="card-footer">
        <div className="assignee">
          <span className="assignee-icon">{task.assignee.charAt(0).toUpperCase()}</span>
          {task.assignee}
        </div>
        <div className="meta">
          <span className="hours">{task.estimateHours}h</span>
          {task.dueDate && <span className="due-date">Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
        </div>
      </div>
    </div>
  );
}
