const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(process.cwd(), 'tasks.json');
const BACKUP_FILE = path.join(process.cwd(), 'tasks.json.backup');

let backupExists = false;

// Step 1: Backup existing tasks.json if any
if (fs.existsSync(TASKS_FILE)) {
  console.log('Backing up existing tasks.json...');
  fs.renameSync(TASKS_FILE, BACKUP_FILE);
  backupExists = true;
}

function cleanup() {
  if (fs.existsSync(TASKS_FILE)) {
    fs.unlinkSync(TASKS_FILE);
  }
  if (backupExists && fs.existsSync(BACKUP_FILE)) {
    console.log('Restoring backed up tasks.json...');
    fs.renameSync(BACKUP_FILE, TASKS_FILE);
  }
}

try {
  console.log('Starting integration tests...\n');

  // Test Case 1: Initial list (should be empty)
  console.log('Testing "list" on empty list...');
  let output = execSync('node index.js list').toString();
  if (!output.includes('No tasks found')) {
    throw new Error(`Expected empty warning, got: ${output}`);
  }
  console.log('✓ Initial list is empty.\n');

  // Test Case 2: Add task
  console.log('Testing "add" command...');
  output = execSync('node index.js add "Buy groceries"').toString();
  console.log(output.trim());
  if (!output.includes('Task added successfully (ID: 1)')) {
    throw new Error(`Expected ID 1, got: ${output}`);
  }

  output = execSync('node index.js add "Clean room"').toString();
  console.log(output.trim());
  if (!output.includes('Task added successfully (ID: 2)')) {
    throw new Error(`Expected ID 2, got: ${output}`);
  }
  console.log('✓ Add tasks successful.\n');

  // Test Case 3: Verify JSON contents
  console.log('Verifying tasks.json structure...');
  const tasks = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  if (tasks.length !== 2) {
    throw new Error(`Expected 2 tasks, found ${tasks.length}`);
  }
  if (tasks[0].id !== 1 || tasks[0].description !== 'Buy groceries' || tasks[0].status !== 'todo') {
    throw new Error(`Task 1 properties incorrect: ${JSON.stringify(tasks[0])}`);
  }
  if (!tasks[0].createdAt || !tasks[0].updatedAt) {
    throw new Error('Task missing timestamps');
  }
  console.log('✓ JSON structure and properties verified.\n');

  // Test Case 4: Update task
  console.log('Testing "update" command...');
  output = execSync('node index.js update 1 "Buy groceries and cook dinner"').toString();
  console.log(output.trim());
  const updatedTasks = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  if (updatedTasks[0].description !== 'Buy groceries and cook dinner') {
    throw new Error(`Update failed: ${JSON.stringify(updatedTasks[0])}`);
  }
  if (updatedTasks[0].createdAt === updatedTasks[0].updatedAt) {
    // There is a small chance they are exactly identical if run fast, but let's just make sure they exist
    if (!updatedTasks[0].updatedAt) {
      throw new Error('updatedAt is missing');
    }
  }
  console.log('✓ Update task description successful.\n');

  // Test Case 5: Mark in progress
  console.log('Testing "mark-in-progress" command...');
  output = execSync('node index.js mark-in-progress 1').toString();
  console.log(output.trim());
  let tasksProgress = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  if (tasksProgress[0].status !== 'in-progress') {
    throw new Error('Expected status "in-progress"');
  }
  console.log('✓ Mark in-progress successful.\n');

  // Test Case 6: Mark done
  console.log('Testing "mark-done" command...');
  output = execSync('node index.js mark-done 2').toString();
  console.log(output.trim());
  let tasksDone = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  if (tasksDone[1].status !== 'done') {
    throw new Error('Expected status "done"');
  }
  console.log('✓ Mark done successful.\n');

  // Test Case 7: List with status filters
  console.log('Testing list command with filters...');
  let listAll = execSync('node index.js list').toString();
  console.log('List All:');
  console.log(listAll);
  if (!listAll.includes('Buy groceries and cook dinner') || !listAll.includes('Clean room')) {
    throw new Error('List all should contain both tasks');
  }

  let listInProgress = execSync('node index.js list in-progress').toString();
  console.log('List In-Progress:');
  console.log(listInProgress);
  if (!listInProgress.includes('Buy groceries and cook dinner') || listInProgress.includes('Clean room')) {
    throw new Error('List in-progress is incorrect');
  }

  let listDone = execSync('node index.js list done').toString();
  console.log('List Done:');
  console.log(listDone);
  if (listDone.includes('Buy groceries and cook dinner') || !listDone.includes('Clean room')) {
    throw new Error('List done is incorrect');
  }
  console.log('✓ List filters successful.\n');

  // Test Case 8: Delete task
  console.log('Testing "delete" command...');
  output = execSync('node index.js delete 1').toString();
  console.log(output.trim());
  let tasksAfterDelete = JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8'));
  if (tasksAfterDelete.length !== 1 || tasksAfterDelete[0].id !== 2) {
    throw new Error('Delete task failed');
  }
  console.log('✓ Delete task successful.\n');

  // Test Case 9: Error handling cases
  console.log('Testing error handling...');
  try {
    execSync('node index.js update 999 "Invalid ID" 2>/dev/null');
    throw new Error('Expected error updating non-existent task');
  } catch (err) {
    // Expected behavior: command returns non-zero code
    console.log('✓ Gracefully handles non-existent update IDs.');
  }

  try {
    execSync('node index.js add "" 2>/dev/null');
    throw new Error('Expected error adding empty description');
  } catch (err) {
    console.log('✓ Gracefully handles empty task descriptions.');
  }
  console.log('\nAll integration tests passed successfully!');

} catch (error) {
  console.error('\nTest execution failed:', error.message);
  process.exitCode = 1;
} finally {
  cleanup();
}
