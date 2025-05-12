import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import tasksReducer from './tasksSlice';
import recuringTasksReducer from './recurringTaskSlice';
import categoriesReducer from './categoriesSlice';
import eventsReducer from './eventsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: tasksReducer,
    recurringTasks: recuringTasksReducer,
    categories: categoriesReducer,
    events: eventsReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;