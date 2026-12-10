import { useEffect, useState } from 'react';
import { Shelf } from './screens/Shelf';
import { Editor } from './screens/Editor';
import { Viewer } from './screens/Viewer';
import { About } from './screens/About';
import { Missing } from './screens/Missing';
import { PinDefs } from './components/ElementView';

type Route = { screen: 'shelf' } | { screen: 'edit'; id: string } | { screen: 'view'; id: string } | { screen: 'about' } | { screen: 'unknown' };

function parse(): Route {
  if (['', '#', '#/'].includes(location.hash)) return { screen: 'shelf' };
  if (/^#\/about\/?$/.test(location.hash)) return { screen: 'about' };
  const m = location.hash.match(/^#\/board\/([^/]+)(\/edit)?\/?$/);
  if (!m) return { screen: 'unknown' };
  return m[2] ? { screen: 'edit', id: m[1] } : { screen: 'view', id: m[1] };
}

export const href = {
  shelf: '#/',
  about: '#/about',
  edit: (id: string) => `#/board/${id}/edit`,
  view: (id: string) => `#/board/${id}`,
};

export const go = {
  shelf: () => (location.hash = href.shelf),
  edit: (id: string) => (location.hash = href.edit(id)),
  view: (id: string) => (location.hash = href.view(id)),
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
      {route.screen === 'about' && <About />}
      {route.screen === 'unknown' && <Missing kind="page" />}
    </>
  );
}
