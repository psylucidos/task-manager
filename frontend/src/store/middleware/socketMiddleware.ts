import { Middleware } from '@reduxjs/toolkit';
import { initializeSocket, getSocket } from '../../socket';
import { updateTask, deleteTask, createTask, updateTaskMiniTask, deleteTaskMiniTask, createTaskMiniTask } from '../slices/tasksSlice';
import { setToken, clearToken, setSocketInitialized  } from '../slices/authSlice';
import { createEvent, deleteEvent, updateEvent } from '../slices/eventsSlice';
import { createRecurringTask, deleteRecurringTask, updateRecurringTask } from '../slices/recurringTaskSlice';
import { RootState } from '../store';
import { setSelectedProject } from '../slices/projectsSlice';
import { setSocketConnected } from '../slices/authSlice';

const selectSelectedProjectId = (state: RootState) => state.projects.selectedProjectId;

let socketInitialized = false;

export const socketMiddleware: Middleware = store => next => action => {
  // if the action is setToken
  if (setToken.match(action)) {
    const authToken = action.payload; // fetch token

    // if the socket not yet initialized
    if (!socketInitialized) {
      const socket = initializeSocket(authToken);
      socketInitialized = true;
      
      // socketio events
      socket.on('connect', () => {
        console.log('socket connected:', socket.id);
        store.dispatch(setSocketConnected(true));
        store.dispatch(setSocketInitialized(true));
      });

      socket.on('disconnect', () => {
        console.log('socket disconnected');
        store.dispatch(setSocketConnected(false));
      });

      socket.on('connect_error', (err) => {
        console.log('socket connection error', err);
        store.dispatch(setSocketConnected(false));
      })

      socket.on('error', (err) => {
        console.log('socket error', err);
        store.dispatch(setSocketConnected(false));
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

      // mini tasks
      socket.on('miniTask.updated', (updateData) => {
        console.log('mini task updated', updateData);
        store.dispatch(updateTaskMiniTask(updateData.miniTask));
      });

      socket.on('miniTask.deleted', (miniTaskId) => {
        console.log('mini task deleted', miniTaskId)
        store.dispatch(deleteTaskMiniTask(Number(miniTaskId.miniTaskId)));
      });

      socket.on('miniTask.created', (createdData) => {
        console.log('mini task creatred', createdData);
        store.dispatch(createTaskMiniTask(createdData.miniTask));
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
        
        if (updateData.recurringTask.projectId !== selectedProjectId) {
          store.dispatch(deleteRecurringTask(Number(updateData.recurringTask.id)));
        } else {
          store.dispatch(updateRecurringTask(updateData.recurringTask));
        }
      });

      socket.on('recurring.deleted', (deletedData) => {
        store.dispatch(deleteRecurringTask(Number(deletedData.recurringTaskId)));
      });

      socket.on('recurring.created', (createdData) => {
        const state = store.getState();
        const selectedProjectId: number | null = selectSelectedProjectId(state);

        if (createdData.recurringTask.projectId !== selectedProjectId) {
          store.dispatch(setSelectedProject(createdData.recurringTask.projectId));
        } else {
          store.dispatch(createRecurringTask(createdData.recurringTask));
        }
      });

    } else {
      // if the socket is initialized but the authToken has been updated
      try {
        const socket = getSocket();
        socket.auth = (cb) => cb({ token: authToken });
        socket.connect(); // triggers re-authentication
      } catch (e) {
        console.error('Socket not initialized but tried to update token.');
      }
    }
  }

  if (clearToken.match(action) && socketInitialized) {
    try {
      const socket = getSocket();
      socket.disconnect();
    } catch (e) {
      console.error('Socket not initialized during disconnect.');
    }
    socketInitialized = false;
  }

  return next(action);
};