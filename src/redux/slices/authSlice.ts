import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

interface User {
  id: number
  name: string
  email: string
}

interface AuthState {
  token: string | null
  user: User | null
}

const initialState: AuthState = {
  // sessionStorage is tab-specific — each browser tab has its own session
  token: sessionStorage.getItem('token'),
  user: sessionStorage.getItem('user')
    ? JSON.parse(sessionStorage.getItem('user')!)
    : null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) => {
      state.user = action.payload.user
      state.token = action.payload.token
      sessionStorage.setItem('token', action.payload.token)
      sessionStorage.setItem('user', JSON.stringify(action.payload.user))
    },
    logout: (state) => {
      state.user = null
      state.token = null
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('user')
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer