import { useState, useMemo, useEffect } from 'react';

export function useFilters(tasksById, board) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [overdueOnly, setOverdueOnly] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const allAssignees = useMemo(() => {
    const assignees = new Set();
    Object.values(tasksById).forEach(t => assignees.add(t.assignee));
    return Array.from(assignees).sort();
  }, [tasksById]);

  const isTaskVisible = (taskId) => {
    const task = tasksById[taskId];
    if (!task) return false;

    // Search
    if (debouncedSearch) {
      const lowerSearch = debouncedSearch.toLowerCase();
      const matchesTitle = task.title.toLowerCase().includes(lowerSearch);
      if (!matchesTitle) return false;
    }

    // Assignee
    if (selectedAssignees.length > 0) {
      if (!selectedAssignees.includes(task.assignee)) return false;
    }

    // Overdue (dueDate < today AND status !== "Done")
    if (overdueOnly) {
      if (task.status === "Done") return false;
      if (!task.dueDate) return false;
      
      const due = new Date(task.dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Start of today

      if (due >= today) return false;
    }

    return true;
  };

  return {
    searchTerm,
    setSearchTerm,
    selectedAssignees,
    setSelectedAssignees,
    overdueOnly,
    setOverdueOnly,
    allAssignees,
    isTaskVisible,
  };
}
