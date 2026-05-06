import { Navigate, Route, Routes } from 'react-router-dom'
import PrivateRoute from './routes/PrivateRoute'
import PublicRoute from './routes/PublicRoute'
import Login from './auth/Login'
import Register from './auth/Register'
import TaskDetail from './pages/TaskDetail'
import AssignedTasks from './pages/AssignedTasks'
import { Toaster } from 'sonner'
import AppLayout from './layouts/AppLayout'
import Profile from './pages/Profile'
import Tasks from './pages/Tasks'

const App = () => {
  return (
    <>
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: '#1c1917',
            border: '1px solid #292524',
            color: '#fff',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        
        <Route element={<PrivateRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/task/:taskId" element={<TaskDetail />} />
            <Route path="/assigned-tasks" element={<AssignedTasks />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

export default App