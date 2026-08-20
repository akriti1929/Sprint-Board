import React, { useEffect, useMemo } from 'react';

export default function SprintDNA({ isOpen, onClose, board, tasksById }) {
  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const metrics = useMemo(() => {
    if (!board || !tasksById) return {};

    const allTasks = Object.values(tasksById);
    const totalCount = allTasks.length;
    if (totalCount === 0) return {
      delivery: 0, wipPressure: 0, reviewPressure: 0, completion: 0,
      assignment: 0, timeliness: 0, health: 0, workload: 0,
      totalHours: 0, completedHours: 0
    };

    let completedTasks = 0;
    let assignedTasks = 0;
    let healthyRecords = 0;
    
    let totalHours = 0;
    let completedHours = 0;
    let activeHours = 0;

    let activeCount = 0;
    let nonOverdueActiveCount = 0;

    const now = new Date();

    allTasks.forEach(t => {
      const isDone = t.status === 'Done';
      if (isDone) completedTasks++;
      if (t.assignee && t.assignee !== 'Unassigned') assignedTasks++;
      if (!t.statusWarning) healthyRecords++;

      const hours = t.estimateHours || 0;
      totalHours += hours;
      if (isDone) {
        completedHours += hours;
      } else {
        activeHours += hours;
        activeCount++;
        
        let isOverdue = false;
        if (t.dueDate) {
          const due = new Date(t.dueDate);
          if (due < now) isOverdue = true;
        }
        if (!isOverdue) nonOverdueActiveCount++;
      }
    });

    const inProgressCount = board['In Progress'] ? board['In Progress'].length : 0;
    const reviewCount = board['Review'] ? board['Review'].length : 0;

    const clamp = (val) => Math.min(Math.max(val, 0), 1);
    const safeDiv = (num, den) => den === 0 ? 0 : num / den;

    return {
      delivery: clamp(safeDiv(completedTasks, totalCount)),
      wipPressure: clamp(safeDiv(inProgressCount, 5)),
      reviewPressure: clamp(safeDiv(reviewCount, 3)),
      completion: clamp(safeDiv(completedHours, totalHours)),
      assignment: clamp(safeDiv(assignedTasks, totalCount)),
      timeliness: clamp(safeDiv(nonOverdueActiveCount, activeCount)),
      health: clamp(safeDiv(healthyRecords, totalCount)),
      workload: clamp(safeDiv(activeHours, totalHours)),
      totalCount,
      totalHours,
      completedHours
    };
  }, [board, tasksById]);

  if (!isOpen) return null;

  const dataPoints = [
    metrics.delivery,
    metrics.wipPressure,
    metrics.completion,
    metrics.reviewPressure,
    metrics.assignment,
    metrics.timeliness,
    metrics.health,
    metrics.workload
  ];

  const labels = [
    "Delivery", "WIP Pressure", "Completion", "Review Pressure",
    "Assignment", "Timeliness", "Data Health", "Workload"
  ];

  const radius = 90;
  const center = 110;
  const axes = 8;

  const polygonPoints = dataPoints.map((val, i) => {
    const v = val || 0;
    const angle = (Math.PI * 2 * i) / axes - Math.PI / 2;
    return `${center + radius * v * Math.cos(angle)},${center + radius * v * Math.sin(angle)}`;
  }).join(' ');

  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <div className="dna-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="dna-modal" onClick={e => e.stopPropagation()}>
        <div className="dna-header">
          <div className="dna-title-area">
            <h2>◈ SPRINT DNA</h2>
            <p>Live fingerprint of your current sprint</p>
          </div>
          <button className="dna-close-btn" onClick={onClose} aria-label="Close Sprint DNA">✕</button>
        </div>

        <div className="dna-content">
          <div className="dna-viz">
            <svg width="220" height="220" viewBox="0 0 220 220" className="dna-svg">
              <defs>
                <radialGradient id="dnaGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--accent-glow)" />
                  <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="0.6" />
                </radialGradient>
                <filter id="pointGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              {/* Radial Grids */}
              {gridLevels.map((level, idx) => {
                const points = Array.from({ length: axes }).map((_, i) => {
                  const angle = (Math.PI * 2 * i) / axes - Math.PI / 2;
                  return `${center + radius * level * Math.cos(angle)},${center + radius * level * Math.sin(angle)}`;
                }).join(' ');
                return <polygon key={idx} points={points} className="dna-grid-poly" />;
              })}
              
              {/* Axis Lines */}
              {Array.from({ length: axes }).map((_, i) => {
                const angle = (Math.PI * 2 * i) / axes - Math.PI / 2;
                return (
                  <line 
                    key={i} 
                    x1={center} y1={center} 
                    x2={center + radius * Math.cos(angle)} 
                    y2={center + radius * Math.sin(angle)} 
                    className="dna-axis-line" 
                  />
                );
              })}

              {/* Data Polygon */}
              <polygon points={polygonPoints} className="dna-data-poly" style={{ fill: 'url(#dnaGradient)' }} />
              
              {/* Data Points */}
              {dataPoints.map((val, i) => {
                const v = val || 0;
                const angle = (Math.PI * 2 * i) / axes - Math.PI / 2;
                const cx = center + radius * v * Math.cos(angle);
                const cy = center + radius * v * Math.sin(angle);
                return (
                  <circle 
                    key={i}
                    cx={cx}
                    cy={cy}
                    r="4"
                    className="dna-data-point"
                    style={{ transformOrigin: `${cx}px ${cy}px` }}
                  />
                );
              })}
            </svg>
          </div>

          <div className="dna-metrics">
            <div className="dna-metric-group">
              <h4>SPRINT SIGNATURE</h4>
              <div className="dna-stat-row">
                <span>Tasks</span>
                <strong>{metrics.totalCount}</strong>
              </div>
              <div className="dna-stat-row">
                <span>Planned</span>
                <strong>{metrics.totalHours}h</strong>
              </div>
              <div className="dna-stat-row">
                <span>Completed</span>
                <strong>{metrics.completedHours}h</strong>
              </div>
            </div>

            <div className="dna-metric-group">
              {labels.map((label, i) => (
                <div className="dna-stat-row dna-sub-stat" key={i}>
                  <span>{label}</span>
                  <strong>{Math.round((dataPoints[i] || 0) * 100)}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
