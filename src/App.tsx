import React from 'react';
import './App.css';
import TopBar from './components/Layout/TopBar';
import CanvasView from './components/Canvas/CanvasView';
import { DEMO_DATA } from './services/demoData';
import { Category } from './types';
import { useCategories } from './hooks/useCategories';
import { connectGmail, syncInitial } from './services/gmailApi';
import { getMe } from './services/authApi';
import { fetchEmails } from './services/emailsApi';
import { processAllEmails } from './services/cerebrasApi';

function App() {
  const { categories, setCategories, updatePosition, refresh } = useCategories(DEMO_DATA.categories);
  const [emails, setEmails] = React.useState(DEMO_DATA.emails);
  const [lastSynced] = React.useState('2 mins ago');
  const [search, setSearch] = React.useState('');
  const [authenticated, setAuthenticated] = React.useState(false);
  const [backendReady, setBackendReady] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const me = await getMe();
        if (me.authenticated) {
          setAuthenticated(true);
          // Seed categories if empty, then load
          try {
            await (await import('./services/http')).http.post('/categories/seed-if-empty');
          } catch {}
          await refresh();
          try {
            const list = await fetchEmails();
            setEmails(list as any);
          } catch {}
          try {
            await processAllEmails();
            const list2 = await fetchEmails();
            setEmails(list2 as any);
            await refresh();
          } catch {}
          setBackendReady(true);
        } else {
          setAuthenticated(false);
        }
      } catch {
        setAuthenticated(false);
      }
    })();
  }, [refresh]);

  const emailCounts = React.useMemo(() => {
    const map: Record<string, { total: number; unread: number }> = {};
    for (const c of categories) {
      map[c.id] = { total: 0, unread: 0 };
    }
    for (const e of emails) {
      if (!e.categoryId) continue;
      if (!map[e.categoryId]) map[e.categoryId] = { total: 0, unread: 0 };
      map[e.categoryId].total += 1;
      if (e.unread) map[e.categoryId].unread += 1;
    }
    return map;
  }, [categories, emails]);

  const handleMove = (id: string, pos: { x: number; y: number }) => {
    setCategories(prev => prev.map(c => (c.id === id ? { ...c, position: pos } : c)));
    if (backendReady) {
      updatePosition(id, pos.x, pos.y);
    }
  };

  const handleOpenCategory = (cat: Category) => {
    // For demo, no-op or could show alert
    console.log('Open category', cat.name);
  };

  const totalEmails = emails.length;
  const unreadCount = emails.filter(e => e.unread).length;

  const visibleCategories = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(c => c.name.toLowerCase().includes(q));
  }, [categories, search]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        totalEmails={totalEmails}
        unreadCount={unreadCount}
        lastSynced={lastSynced}
        onSearch={(v) => setSearch(v)}
        onSync={async () => {
          try {
            if (!authenticated) {
              connectGmail();
              return;
            }
            await syncInitial();
          } catch (e) {
            console.warn(e);
          }
        }}
        onOpenSettings={() => {
          if (authenticated) return;
          connectGmail();
        }}
      />
      <CanvasView
        categories={visibleCategories}
        emailCounts={emailCounts}
        onMove={handleMove}
        onOpenCategory={handleOpenCategory}
      />
    </div>
  );
}

export default App;
