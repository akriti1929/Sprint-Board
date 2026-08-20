import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { cleanTasks } from './dataCleaner.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rawData = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/tasks.json'), 'utf-8'));

const { tasks, issuesFixed } = cleanTasks(rawData);

console.log('--- Cleaning Results ---');
console.log(`Total Tasks Loaded: ${tasks.length}`);
console.log(`Issues Fixed: ${issuesFixed}`);
console.log('--- Cleaned Data Sample ---');
console.log(JSON.stringify(tasks.slice(0, 3), null, 2));
