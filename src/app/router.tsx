import { createBrowserRouter } from 'react-router'
import { DashboardPage } from './DashboardPage'
import { AppLayout } from '../components/layout/AppLayout'
import { GuestOnly, RequireAuth } from '../features/auth/components/AuthRoutes'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { RegisterPage } from '../features/auth/pages/RegisterPage'
import { StudentListPage } from '../features/students/pages/StudentListPage'
import { ClassGroupsPage } from '../features/class-groups/pages/ClassGroupsPage'
import { CoursesPage } from '../features/courses/pages/CoursesPage'

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'students',
            element: <StudentListPage />,
          },
          {
            path: 'class-groups',
            element: <ClassGroupsPage />,
          },
          {
            path: 'courses',
            element: <CoursesPage />,
          },
        ],
      },
    ],
  },
])
