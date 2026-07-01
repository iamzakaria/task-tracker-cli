#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(process.cwd(), 'tasks.json');

function printUsage() {
  console.log(`Task Tracker CLI - Manage your tasks from the command line

Usage:
  task-cli add "<description>"                  Add a new task
  task-cli update <id> "<new description>"     Update a task's description
  task-cli delete <id>                          Delete a task
  task-cli mark-in-progress <id>                Mark a task as in progress
  task-cli mark-done <id>                       Mark a task as done
  task-cli list                                 List all tasks
  task-cli list <status>                        List tasks by status (todo, in-progress, done)
`);
}

function loadTasks() {
  try {
    if (!fs.existsSync(TASKS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(TASKS_FILE, 'utf8');
    if (!data.trim()) {
      return [];
    }
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading tasks from ${TASKS_FILE}:`, error.message);
    process.exit(1);
  }
}

function saveTasks(tasks) {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
  } catch (error) {
    console.error(`Error saving tasks to ${TASKS_FILE}:`, error.message);
    process.exit(1);
  }
}

function getNextId(tasks) {
  if (tasks.length === 0) {
    return 1;
  }
  return Math.max(...tasks.map(t => t.id)) + 1;
}

function handleAdd(description) {
  if (!description || !description.trim()) {
    console.error('Error: Task description cannot be empty.');
    process.exit(1);
  }

  const tasks = loadTasks();
  const newId = getNextId(tasks);
  const now = new Date().toISOString();

  const newTask = {
    id: newId,
    description: description.trim(),
    status: 'todo',
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  saveTasks(tasks);
  console.log(`Task added successfully (ID: ${newId})`);
}

function handleUpdate(idStr, description) {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a valid number.');
    process.exit(1);
  }

  if (!description || !description.trim()) {
    console.error('Error: Task description cannot be empty.');
    process.exit(1);
  }

  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    console.error(`Error: Task with ID ${id} not found.`);
    process.exit(1);
  }

  task.description = description.trim();
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  console.log(`Task updated successfully (ID: ${id})`);
}

function handleDelete(idStr) {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a valid number.');
    process.exit(1);
  }

  const tasks = loadTasks();
  const taskIndex = tasks.findIndex(t => t.id === id);

  if (taskIndex === -1) {
    console.error(`Error: Task with ID ${id} not found.`);
    process.exit(1);
  }

  tasks.splice(taskIndex, 1);
  saveTasks(tasks);
  console.log(`Task deleted successfully (ID: ${id})`);
}

function handleMarkStatus(idStr, status) {
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    console.error('Error: Task ID must be a valid number.');
    process.exit(1);
  }

  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    console.error(`Error: Task with ID ${id} not found.`);
    process.exit(1);
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  console.log(`Task marked as ${status} successfully (ID: ${id})`);
}

function handleList(statusFilter) {
  if (statusFilter && !['todo', 'in-progress', 'done'].includes(statusFilter)) {
    console.error("Error: Invalid status. Allowed statuses are: todo, in-progress, done.");
    process.exit(1);
  }

  const tasks = loadTasks();
  const filteredTasks = statusFilter
    ? tasks.filter(t => t.status === statusFilter)
    : tasks;

  if (filteredTasks.length === 0) {
    console.log(statusFilter ? `No tasks found with status "${statusFilter}".` : 'No tasks found.');
    return;
  }

  console.log('\nID   | Status       | Description');
  console.log('-----|--------------|----------------------------------------');
  filteredTasks.forEach(t => {
    // Pad fields to align nicely
    const idCol = String(t.id).padEnd(4);
    const statusCol = t.status.padEnd(12);
    console.log(`${idCol} | ${statusCol} | ${t.description}`);
  });
  console.log(''); // blank line at the end
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    process.exit(0);
  }

  const command = args[0];

  switch (command) {
    case 'add':
      handleAdd(args[1]);
      break;
    case 'update':
      handleUpdate(args[1], args[2]);
      break;
    case 'delete':
      handleDelete(args[1]);
      break;
    case 'mark-in-progress':
      handleMarkStatus(args[1], 'in-progress');
      break;
    case 'mark-done':
      handleMarkStatus(args[1], 'done');
      break;
    case 'list':
      handleList(args[1]);
      break;
    case 'help':
    case '--help':
    case '-h':
      printUsage();
      break;
    default:
      console.error(`Error: Unknown command "${command}".`);
      printUsage();
      process.exit(1);
  }
}

main();
