import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  timezone: string | null;
}

const initialState: AuthState = {
  token: localStorage.getItem('jwtToken'),
  timezone: localStorage.getItem('timezone'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    clearToken: (state) => {
      state.token = null;
    },
    setTimezone: (state, action: PayloadAction<string>) => {
      state.timezone = action.payload;
    },
  },
});

export const { setToken, clearToken, setTimezone } = authSlice.actions;
export default authSlice.reducer;