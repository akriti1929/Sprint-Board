import React from 'react';

export default function FilterBar({ 
  searchTerm, 
  setSearchTerm, 
  allAssignees, 
  selectedAssignees, 
  setSelectedAssignees,
  overdueOnly,
  setOverdueOnly
}) {
  const toggleAssignee = (assignee) => {
    if (selectedAssignees.includes(assignee)) {
      setSelectedAssignees(selectedAssignees.filter(a => a !== assignee));
    } else {
      setSelectedAssignees([...selectedAssignees, assignee]);
    }
  };

  const hasActiveFilters = searchTerm !== '' || selectedAssignees.length > 0 || overdueOnly;
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedAssignees([]);
    setOverdueOnly(false);
  };

  return (
    <div className="filter-bar">
      <div className="search-box">
        <input 
          type="text" 
          placeholder="Search tasks..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="assignee-filter">
        <span className="filter-label">Assignees:</span>
        <div className="assignee-badges">
          {allAssignees.map(a => (
            <button 
              key={a}
              className={`assignee-badge ${selectedAssignees.includes(a) ? 'active' : ''}`}
              onClick={() => toggleAssignee(a)}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="overdue-filter">
        <label className="toggle-label">
          <input 
            type="checkbox" 
            checked={overdueOnly} 
            onChange={(e) => setOverdueOnly(e.target.checked)}
          />
          Overdue Only
        </label>
      </div>

      {hasActiveFilters && (
        <button className="clear-filters-btn" onClick={clearFilters} style={{marginLeft: '12px', padding: '6px 12px', borderRadius: '4px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', cursor: 'pointer'}}>
          Clear Filters
        </button>
      )}
    </div>
  );
}
