import fs from 'fs';
import path from 'path';

const statuses = ["Backlog", "In Progress", "Review", "Done"];
const badStatuses = ["Planning", "Completed", "null", "garbage", "in progress", "DONE"];
const assignees = ["Alice", "Bob", "Charlie", "Diana"];
const badAssignees = [null, undefined, "", "N/A", "n/a"];
const dateFormats = (d) => {
  const pad = (n) => n.toString().padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  return [
    `${yyyy}-${mm}-${dd}`,
    `${dd}/${mm}/${yyyy}`,
    `${monthNames[d.getMonth()]} ${d.getDate()}, ${yyyy}`
  ];
};

const tasks = [];
let idCounter = 1;

// 1. Generate 35 valid/mixed tasks
for (let i = 0; i < 35; i++) {
  const isBadStatus = i % 7 === 0;
  const isBadAssignee = i % 5 === 0;
  const isBadEstimate = i % 6 === 0;
  const isNegativeEstimate = i % 8 === 0;
  
  const d = new Date(2024, 0, 10 + i);
  const formats = dateFormats(d);
  
  tasks.push({
    id: `TASK-${idCounter.toString().padStart(3, '0')}`,
    title: `Temporary Dev Task ${idCounter}`,
    description: `This is a temporary development task generated to test cleaning rules.`,
    assignee: isBadAssignee ? badAssignees[i % badAssignees.length] : assignees[i % assignees.length],
    estimateHours: isBadEstimate ? (isNegativeEstimate ? -5 : "abc") : (Math.floor(Math.random() * 8) + 1),
    status: isBadStatus ? badStatuses[i % badStatuses.length] : statuses[i % statuses.length],
    dueDate: formats[i % formats.length],
    completedDate: null
  });
  idCounter++;
}

// 2. Generate 5 duplicates (re-using previous IDs)
for (let i = 0; i < 5; i++) {
  const targetId = `TASK-${(i + 1).toString().padStart(3, '0')}`; // Duplicate TASK-001 to TASK-005
  tasks.push({
    id: targetId,
    title: `Temporary Dev Task ${i + 1} (Duplicate/Updated)`,
    description: `This duplicate should override the previous one.`,
    assignee: assignees[i % assignees.length],
    estimateHours: 4,
    status: "Backlog",
    dueDate: "2024-12-31",
    completedDate: null
  });
}

// Total tasks = 35 + 5 = 40.
// Write to public/tasks.json
const outputPath = path.join(process.cwd(), 'public', 'tasks.json');
fs.writeFileSync(outputPath, JSON.stringify(tasks, null, 2));

console.log(`Generated exactly ${tasks.length} records to ${outputPath}`);
