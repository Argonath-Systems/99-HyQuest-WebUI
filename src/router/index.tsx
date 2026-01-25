import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Editor } from '../pages/Editor';
import { NotFound } from '../pages/NotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Editor />,
  },
  {
    path: '/editor/:questId?',
    element: <Editor />,
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);

export const Router = () => {
  return <RouterProvider router={router} />;
};
