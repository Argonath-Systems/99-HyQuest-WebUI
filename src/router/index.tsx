import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Dashboard } from '../pages/Dashboard';
import { Editor } from '../pages/Editor';
import { Login } from '../pages/Login';
import { NotFound } from '../pages/NotFound';
import { getAuthToken } from '../api/client';

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = getAuthToken();
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Editor />
      </ProtectedRoute>
    ),
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/editor/:questId?',
    element: (
      <ProtectedRoute>
        <Editor />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);

export const Router = () => {
  return <RouterProvider router={router} />;
};
