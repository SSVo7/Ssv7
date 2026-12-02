import React, { useCallback, useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppId, appById } from './src/apps';
import { Home } from './src/screens/Home';
import { AppGrid } from './src/screens/AppGrid';
import { ProjectSettings } from './src/screens/ProjectSettings';
import { color } from './src/theme';

type Route = { name: 'home' } | { name: 'app'; id: AppId } | { name: 'settings' };

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [history, setHistory] = useState<Route[]>([]);

  const go = useCallback((next: Route) => {
    setHistory((h) => [...h, route]);
    setRoute(next);
  }, [route]);

  const back = useCallback(() => {
    setHistory((h) => {
      const prev = h[h.length - 1];
      if (prev) setRoute(prev);
      return h.slice(0, -1);
    });
  }, []);

  let body: React.ReactNode;
  if (route.name === 'home') {
    body = <Home onOpenApp={(id) => go({ name: 'app', id })} onRun={(id) => go({ name: 'app', id })} />;
  } else if (route.name === 'app') {
    const app = appById(route.id);
    body = <AppGrid app={app} onBack={back} onOpenSettings={() => go({ name: 'settings' })} />;
  } else {
    body = <ProjectSettings onBack={back} />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: color.surfaceSheet }}>
        <StatusBar style="light" />
        {body}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
