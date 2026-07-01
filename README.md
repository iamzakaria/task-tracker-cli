# Task Tracker CLI

A lightweight, zero-dependency command-line interface (CLI) to track and manage your tasks. Built as a solution for the [roadmap.sh Task Tracker project](https://roadmap.sh/projects/task-tracker).

## Features

- **Add, Update, and Delete** tasks.
- **Mark tasks** as `in-progress` or `done`.
- **List tasks** with status filtering (`todo`, `in-progress`, `done`, or show all).
- **JSON Storage**: Tasks are saved in a `tasks.json` file in the directory where the command is executed.
- **Zero External Dependencies**: Created using only native Node.js modules (`fs`, `path`).

## Prerequisites

- [Node.js](https://nodejs.org/) installed (v14 or higher recommended).

## Installation

1. Clone or copy this repository to your local machine.
2. Navigate to the project directory:
   ```bash
   cd task-tracker-cli
   ```
3. Link the package globally so you can use the `task-cli` command anywhere in your terminal:
   ```bash
   npm link
   ```

*Note: On some systems, you may need to run `sudo npm link` depending on your Node.js configuration, or you can run it directly as `node path/to/index.js`.*

## Usage

Here is the list of commands and their usage:

### 1. Adding a new task
Initially, new tasks are created with a status of `todo`.
```bash
task-cli add "Buy groceries"
# Output: Task added successfully (ID: 1)
```

### 2. Updating a task description
```bash
task-cli update 1 "Buy groceries and cook dinner"
# Output: Task updated successfully (ID: 1)
```

### 3. Deleting a task
```bash
task-cli delete 1
# Output: Task deleted successfully (ID: 1)
```

### 4. Marking status
Mark a task as in-progress:
```bash
task-cli mark-in-progress 1
# Output: Task marked as in-progress successfully (ID: 1)
```

Mark a task as done:
```bash
task-cli mark-done 1
# Output: Task marked as done successfully (ID: 1)
```

### 5. Listing tasks
List all tasks:
```bash
task-cli list
```

List tasks by a specific status (`todo`, `in-progress`, or `done`):
```bash
task-cli list todo
task-cli list in-progress
task-cli list done
```

## Running Tests

An integration test suite is provided to verify all core features and error-handling conditions. To run the tests, run:

```bash
npm test
```
