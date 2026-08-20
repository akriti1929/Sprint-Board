export function cleanTasks(rawTasks) {
  let issuesFixed = 0;
  
  const seenIds = new Set();
  const dedupedTasksReversed = [];
  
  // 1. Duplicate IDs: iterate from end, keep first-seen (latest) occurrence
  for (let i = rawTasks.length - 1; i >= 0; i--) {
    const task = rawTasks[i];
    if (seenIds.has(task.id)) {
      issuesFixed++; // Earlier duplicate found and discarded
    } else {
      seenIds.add(task.id);
      dedupedTasksReversed.push(task);
    }
  }
  
  const tasks = dedupedTasksReversed.reverse().map(rawTask => {
    const task = { ...rawTask };

    // Dates
    const parseDate = (dateStr) => {
      if (!dateStr) return null;
      if (typeof dateStr !== 'string') return new Date(dateStr).toISOString();

      const str = dateStr.trim();
      if (!str) return null;
      
      // Explicitly Handle DD/MM/YYYY to avoid US format misinterpretation
      if (str.match(/^\d{1,2}\/\d{1,2}\/\d{4}$/)) {
        const parts = str.split('/');
        // parts[0] is DD, parts[1] is MM, parts[2] is YYYY
        const d = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
        if (!isNaN(d.getTime())) return d.toISOString();
      }
      
      // Fallback for YYYY-MM-DD or "June 5, 2026"
      const d = new Date(str);
      if (!isNaN(d.getTime())) return d.toISOString();
      
      return null;
    };
    task.dueDate = parseDate(task.dueDate);
    task.completedDate = parseDate(task.completedDate);

    // Assignee
    const isInvalidAssignee = (val) => {
      if (val === null || val === undefined) return true;
      if (typeof val !== 'string') return true;
      const trimmed = val.trim();
      if (trimmed === '' || trimmed.toLowerCase() === 'n/a') return true;
      return false;
    };

    if (isInvalidAssignee(task.assignee)) {
      task.assignee = 'Unassigned';
      issuesFixed++;
    } else {
      task.assignee = task.assignee.trim();
    }

    // Estimate hours
    const originalEstimate = task.estimateHours;
    if (originalEstimate === null || originalEstimate === undefined || originalEstimate === '') {
      task.estimateHours = 0;
      issuesFixed++;
    } else {
      const num = Number(originalEstimate);
      if (isNaN(num)) {
        task.estimateHours = 0;
        issuesFixed++;
      } else if (num < 0) {
        task.estimateHours = 0;
        issuesFixed++;
      } else {
        // Valid numeric string or number
        task.estimateHours = num;
      }
    }

    // Status
    const validStatuses = ["Backlog", "In Progress", "Review", "Done"];
    if (!validStatuses.includes(task.status)) {
      task.status = "Backlog";
      task.statusWarning = true;
      issuesFixed++;
    } else {
      task.statusWarning = false;
    }

    // Final shape
    return {
      id: task.id,
      title: task.title || "Untitled",
      description: task.description || "",
      assignee: task.assignee,
      estimateHours: task.estimateHours,
      status: task.status,
      dueDate: task.dueDate,
      completedDate: task.completedDate,
      statusWarning: task.statusWarning
    };
  });

  return { tasks, issuesFixed };
}
