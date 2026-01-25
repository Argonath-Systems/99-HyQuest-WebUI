import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { Router } from './router';
import { theme } from './theme/theme';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './theme/global.css';

function App() {
  return (
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <Notifications position="top-right" />
      <Router />
    </MantineProvider>
  );
}

export default App;
