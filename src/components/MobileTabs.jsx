import React from 'react';

const COLUMNS = ["Backlog", "In Progress", "Review", "Done"];

export default function MobileTabs({ activeTab, setActiveTab }) {
  return (
    <div className="mobile-tabs">
      {COLUMNS.map(col => (
        <button
          key={col}
          className={`tab-btn ${activeTab === col ? 'active' : ''}`}
          onClick={() => setActiveTab(col)}
        >
          {col}
        </button>
      ))}
    </div>
  );
}
