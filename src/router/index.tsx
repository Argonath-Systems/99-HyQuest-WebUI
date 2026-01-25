import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Editor } from '../pages/Editor';
import { NotFound } from '../pages/NotFound';

// Get the base path for GitHub Pages
const basename = import.meta.env.PROD ? '/99-HyQuest-WebUI' : '';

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
], {
  basename,
});

export const Router = () => {
  return <RouterProvider router={router} />;
};
