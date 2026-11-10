import { useEffect, useState } from 'react';
import { Shelf } from './screens/Shelf';
import { Editor } from './screens/Editor';
import { Viewer } from './screens/Viewer';
import { PinDefs } from './components/ElementView';

type Route = { screen: 'shelf' } | { screen: 'edit'; id: string } | { screen: 'view'; id: string };

function parse(): Route {
  const m = location.hash.match(/^#\/board\/([^/]+)(\/edit)?$/);
  if (!m) return { screen: 'shelf' };
  return m[2] ? { screen: 'edit', id: m[1] } : { screen: 'view', id: m[1] };
}

export const go = {
  shelf: () => (location.hash = '#/'),
  edit: (id: string) => (location.hash = `#/board/${id}/edit`),
  view: (id: string) => (location.hash = `#/board/${id}`),
};

export function App() {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  return (
    <>
      <PinDefs />
      {route.screen === 'shelf' && <Shelf />}
      {route.screen === 'edit' && <Editor key={route.id} id={route.id} />}
      {route.screen === 'view' && <Viewer key={route.id} id={route.id} />}
    </>
  );
}
