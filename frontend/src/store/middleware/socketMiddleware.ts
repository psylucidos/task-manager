import { Middleware } from '@reduxjs/toolkit';
import { initializeSocket } from '../../socket';
import { updateTask, deleteTask, createTask } from '../slices/tasksSlice';
import { setToken, clearToken  } from '../slices/authSlice';
import { createEvent, deleteEvent, updateEvent } from '../slices/eventsSlice';
import { createRecurringTask, deleteRecurringTask, updateRecurringTask } from '../slices/recurringTaskSlice';

let socketInitialized = false;

export const socketMiddleware: Middleware = store => next => action => {
  const authToken = localStorage.getItem('jwtToken');

  if (setToken.match(action) && !socketInitialized && authToken) {
    const socket = initializeSocket(authToken);
    socketInitialized = true;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    // tasks
    socket.on('task.updated', (updateData) => {
      store.dispatch(updateTask(updateData.task));
    });

    socket.on('task.deleted', (taskId) => {
      store.dispatch(deleteTask(Number(taskId.taskId)));
    });

    socket.on('task.created', (createdData) => {
      store.dispatch(createTask(createdData.task));
    });

    // events
    socket.on('event.updated', (updateData) => {
      store.dispatch(updateEvent(updateData.event));
    });

    socket.on('event.deleted', (eventId) => {
      store.dispatch(deleteEvent(Number(eventId.eventId)));
    });

    socket.on('event.created', (createdData) => {
      store.dispatch(createEvent(createdData.event));
    });

    // recurring tasks
    socket.on('recurring.updated', (updateData) => {
      store.dispatch(updateRecurringTask(updateData.task));
    });

    socket.on('recurring.deleted', (taskId) => {
      store.dispatch(deleteRecurringTask(Number(taskId.taskId)));
    });

    socket.on('recurring.created', (createdData) => {
      store.dispatch(createRecurringTask(createdData.task));
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });
  }

  if (clearToken.match(action) && socketInitialized && authToken) {
    const socket = initializeSocket(authToken); // returns existing instance
    socket.disconnect();
    socketInitialized = false;
  }

  return next(action);
};