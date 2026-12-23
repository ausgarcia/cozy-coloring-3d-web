import { useEffect, useState } from 'react';
import { HomePage } from './components/HomePage';
import { SceneEditor } from './components/SceneEditor';
import { getSceneById } from './scenes';

function getInitialSceneId(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const s = params.get('scene');
    if (s && getSceneById(s)) return s;
  } catch {
    // ignore
  }
  return null;
}

export function App() {
  const [activeSceneId, setActiveSceneId] = useState<string | null>(getInitialSceneId);

  useEffect(() => {
    document.documentElement.dataset.theme = 'indigo';
  }, []);

  const activeScene = activeSceneId ? getSceneById(activeSceneId) : undefined;

  if (activeScene) {
    return <SceneEditor scene={activeScene} onBack={() => setActiveSceneId(null)} />;
  }

  return <HomePage onSelectScene={setActiveSceneId} />;
}

export default App;
