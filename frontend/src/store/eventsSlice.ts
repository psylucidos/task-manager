import { createSlice, current, PayloadAction } from '@reduxjs/toolkit';

import Event from '../interfaces/Event.interface';
import Category from '../interfaces/Category.interface';

interface EventsState {
  events: Event[];
}

const initialState: EventsState = {
  events: [],
};

function sortEvents(eventA: Event, eventB: Event) {
  let a = eventA.startTime ? new Date(eventA.startTime).getTime() : 3000000000000;
  let b = eventB.endTime ? new Date(eventB.endTime).getTime() : 3000000000000;
  return a - b;
}

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    setEvents: (state, action: PayloadAction<Event[]>) => {
      state.events = action.payload;
    },
    createEvent: (state, action: PayloadAction<Event>) => {
      state.events.push(action.payload);
      state.events.sort(sortEvents);
    },
    updateEvent: (state, action: PayloadAction<Event>) => {
      const index = state.events.findIndex((event) => event.id === action.payload.id);
      if (index !== -1) {
        state.events[index] = action.payload;
      }
      state.events.sort(sortEvents);
    },
    updateCategoryNameOfEventsByCategory: (state, action: PayloadAction<Category>) => {
      const updatedCategory = action.payload;
      state.events = state.events.map((event: Event) => {
        if (event.categoryId === updatedCategory.id) {
          event.category = updatedCategory;
          return event;
        } else {
          return event;
        }
      });
    },
    deleteEvent: (state, action: PayloadAction<number>) => {
      state.events = state.events.filter((event) => event.id !== action.payload);
    },
    deleteEventsByCategory: (state, action: PayloadAction<number>) => {
      const deletedCategoryId: number = action.payload;
      state.events = state.events.filter((event) => event.categoryId !== deletedCategoryId);
    },
  },
});

export const { setEvents, createEvent, updateEvent, updateCategoryNameOfEventsByCategory, deleteEvent, deleteEventsByCategory } = eventsSlice.actions;

export default eventsSlice.reducer;
