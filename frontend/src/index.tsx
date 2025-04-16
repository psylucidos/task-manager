import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes, Navigate } from "react-router";

import { Provider } from 'react-redux';
import { store } from './store/store';

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme';

import PageNotFound from './pages/PageNotFound';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/auth/AuthPage';
import TasksPage from './pages/app/TasksPage';
import AppLayout from './layouts/AppLayout';
import ToDoPage from './pages/app/ToDo';
import BugReportPage from './pages/app/BugReport';
import EmailConfirmationPage from './pages/auth/EmailConfirmationPage';

const rootElement = document.getElementById('root');
const root = ReactDOM.createRoot(rootElement!);

root.render(
  <Provider store={store}>
    <ThemeProvider theme={theme}>
      {/* CssBaseline kickstart an elegant, consistent, and simple baseline to build upon. */}
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth">
            <Route index element={<AuthPage />} />
            <Route path="confirm" element={<EmailConfirmationPage />} />
          </Route>
          <Route path="/app">
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="tasks" replace />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="todo" element={<ToDoPage />} />
              <Route path="bugreport" element={<BugReportPage />} />
            </Route>
          </Route>
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </Provider>,
);
