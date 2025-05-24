import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tasksReducer from './slices/tasksSlice';
import recuringTasksReducer from './slices/recurringTaskSlice';
import categoriesReducer from './slices/categoriesSlice';
import eventsReducer from './slices/eventsSlice';
import { socketMiddleware } from './middleware/socketMiddleware';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: tasksReducer,
    recurringTasks: recuringTasksReducer,
    categories: categoriesReducer,
    events: eventsReducer
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(socketMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;