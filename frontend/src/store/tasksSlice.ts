import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import Task from '../interfaces/Task.interface';

// Define initial state type
interface TasksState {
  normalizedTasks: Task[];
}

const initialState: TasksState = {
  normalizedTasks: [],
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    // Action to set the tasks from API
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.normalizedTasks = action.payload;
    },

    // Action to create a new task
    createTask: (state, action: PayloadAction<Task>) => {
      state.normalizedTasks.push(action.payload);
    },

    // Action to update an existing task
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.normalizedTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.normalizedTasks[index] = action.payload;
      }
    },

    // Action to delete a task
    deleteTask: (state, action: PayloadAction<number>) => {
      state.normalizedTasks = state.normalizedTasks.filter((task) => task.id !== action.payload);
    },
  },
});

// Export actions
export const { setTasks, createTask, updateTask, deleteTask } = tasksSlice.actions;

// Export the reducer
export default tasksSlice.reducer;
