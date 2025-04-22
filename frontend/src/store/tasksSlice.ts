import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import Task from '../interfaces/Task.interface';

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
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.normalizedTasks = action.payload;
    },
    createTask: (state, action: PayloadAction<Task>) => {
      state.normalizedTasks.push(action.payload);
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.normalizedTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.normalizedTasks[index] = action.payload;
      }
    },
    deleteTask: (state, action: PayloadAction<number>) => {
      state.normalizedTasks = state.normalizedTasks.filter((task) => task.id !== action.payload);
    },
  },
});

export const { setTasks, createTask, updateTask, deleteTask } = tasksSlice.actions;

export default tasksSlice.reducer;
