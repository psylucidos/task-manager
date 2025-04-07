import * as React from 'react';
import Header from "./components/Header";
import { Outlet } from 'react-router';
import { Container } from '@mui/material';

export default function AppLayout() {
  return (
    <div>
      <Header />
      <div>
        <Outlet />
      </div>
    </div>
  )
}
