import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Center, Loader, Stack, Text } from '@mantine/core';
import { NotFound } from '../pages/NotFound';

// Lazy load the Editor component (includes heavy ReactFlow dependency)
const Editor = lazy(() => import('../pages/Editor').then(module => ({ default: module.Editor })));

// Loading fallback component
const EditorLoadingFallback = () => (
  <Center style={{ minHeight: '100vh', background: 'var(--mantine-color-dark-8)' }}>
    <Stack align="center" gap="md">
      <Loader color="gold" size="lg" type="dots" />
      <Text c="dimmed" size="sm">Loading Quest Designer...</Text>
    </Stack>
  </Center>
);

// Get the base path for GitHub Pages
const basename = import.meta.env.PROD ? '/99-HyQuest-WebUI' : '';

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<EditorLoadingFallback />}>
        <Editor />
      </Suspense>
    ),
  },
  {
    path: '/editor/:questId?',
    element: (
      <Suspense fallback={<EditorLoadingFallback />}>
        <Editor />
      </Suspense>
    ),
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
