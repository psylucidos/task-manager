import { Middleware } from '@reduxjs/toolkit';
import { initializeSocket } from '../../socket';
import { updateTask, deleteTask, createTask } from '../slices/tasksSlice';
import { setToken, clearToken  } from '../slices/authSlice';

let socketInitialized = false;

export const socketMiddleware: Middleware = store => next => action => {
  if (setToken.match(action) && !socketInitialized) {
    const socket = initializeSocket();
    socketInitialized = true;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    socket.on('task.updated', (updateData) => {
      store.dispatch(updateTask(updateData.task));
    });

    socket.on('task.deleted', (taskId) => {
      store.dispatch(deleteTask(Number(taskId.taskId)));
    });

    socket.on('task.created', (createdData) => {
      store.dispatch(createTask(createdData.task));
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });
  }

  if (clearToken.match(action) && socketInitialized) {
    const socket = initializeSocket(); // returns existing instance
    socket.disconnect();
    socketInitialized = false;
  }

  return next(action);
};