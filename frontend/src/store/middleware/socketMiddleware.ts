import { Middleware } from '@reduxjs/toolkit';
import { initializeSocket } from '../../socket';
import { updateTask, deleteTask, createTask } from '../slices/tasksSlice';
import { setToken, clearToken  } from '../slices/authSlice';
import { createEvent, deleteEvent, updateEvent } from '../slices/eventsSlice';
import { createRecurringTask, deleteRecurringTask, updateRecurringTask } from '../slices/recurringTaskSlice';
import { RootState } from '../store';
import { setSelectedProject } from '../slices/projectsSlice';

const selectSelectedProjectId = (state: RootState) => state.projects.selectedProjectId;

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
      const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);
      
      if (updateData.task.projectId !== selectedProjectId) {
        store.dispatch(deleteTask(Number(updateData.task.id)));
      } else {
        store.dispatch(updateTask(updateData.task));
      }
    });

    socket.on('task.deleted', (taskId) => {
      store.dispatch(deleteTask(Number(taskId.taskId)));
    });

    socket.on('task.created', (createdData) => {
      const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);

      if (createdData.task.projectId !== selectedProjectId) {
        store.dispatch(setSelectedProject(createdData.task.projectId));
      } else {
        store.dispatch(createTask(createdData.task));
      }
    });

    // events
    socket.on('event.updated', (updateData) => {
      const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);
      
      if (updateData.event.projectId !== selectedProjectId) {
        store.dispatch(deleteEvent(Number(updateData.event.id)));
      } else {
        store.dispatch(updateEvent(updateData.event));
      }
    });

    socket.on('event.deleted', (eventId) => {
      store.dispatch(deleteEvent(Number(eventId.eventId)));
    });

    socket.on('event.created', (createdData) => {
      const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);

      if (createdData.event.projectId !== selectedProjectId) {
        store.dispatch(setSelectedProject(createdData.event.projectId));
      } else {
        store.dispatch(createEvent(createdData.event));
      }
    });

    // recurring tasks
    socket.on('recurring.updated', (updateData) => {
      const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);
      
      if (updateData.task.projectId !== selectedProjectId) {
        store.dispatch(deleteRecurringTask(Number(updateData.task.id)));
      } else {
        store.dispatch(updateRecurringTask(updateData.task));
      }
    });

    socket.on('recurring.deleted', (taskId) => {
      store.dispatch(deleteRecurringTask(Number(taskId.taskId)));
    });

    socket.on('recurring.created', (createdData) => {const state = store.getState();
      const selectedProjectId: number | null = selectSelectedProjectId(state);

      if (createdData.task.projectId !== selectedProjectId) {
        store.dispatch(setSelectedProject(createdData.task.projectId));
      } else {
        store.dispatch(createRecurringTask(createdData.task));
      }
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