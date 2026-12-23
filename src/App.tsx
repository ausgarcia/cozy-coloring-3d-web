import { useState } from 'react';
import { HomePage } from './components/HomePage';
import { SceneEditor } from './components/SceneEditor';
import { getSceneById } from './scenes';

export function App() {
  const [activeSceneId, setActiveSceneId] = useState<string | null>(null);
  const activeScene = activeSceneId ? getSceneById(activeSceneId) : undefined;

  if (activeScene) {
    return <SceneEditor scene={activeScene} onBack={() => setActiveSceneId(null)} />;
  }

  return <HomePage onSelectScene={setActiveSceneId} />;
}

export default App;
