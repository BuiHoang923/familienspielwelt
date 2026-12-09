import { Layout } from './components/Layout';
import { usePath } from './router';
import { HomePage } from './pages/Home';
import { GamesPage } from './pages/Games';
import { GamePage } from './pages/GamePage';
import { FamilyPage } from './pages/Family';
import { SettingsPage } from './pages/SettingsPage';
import { gameById } from './games/registry';
import { categories } from './games/registry';

export function App() {
  const path = usePath();

  if (path.startsWith('/spiel/')) {
    const id = path.split('/')[2];
    return (
      <Layout path="/spiele" title={gameById(id)?.title ?? 'Spiel'} backTo="/spiele">
        <GamePage key={id} id={id} />
      </Layout>
    );
  }
  if (path.startsWith('/spiele')) {
    const cat = path.split('/')[2];
    const title = categories.find((c) => c.id === cat)?.title ?? 'Alle Spiele';
    return (
      <Layout path={path} title={title}>
        <GamesPage key={cat ?? 'alle'} initialCategory={cat} />
      </Layout>
    );
  }
  if (path.startsWith('/familie')) {
    return (
      <Layout path={path} title="Unsere Familie">
        <FamilyPage />
      </Layout>
    );
  }
  if (path.startsWith('/einstellungen')) {
    return (
      <Layout path={path} title="Einstellungen">
        <SettingsPage />
      </Layout>
    );
  }
  return (
    <Layout path="/">
      <HomePage />
    </Layout>
  );
}
