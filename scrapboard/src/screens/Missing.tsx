import { SiteNav } from '../components/SiteNav';
import { useScreen } from '../hooks';

const COPY = {
  board: { title: 'This board isn’t on the wall anymore', body: 'It may have been taken down, or it was made in a different browser. Boards stay in the browser where you made them.' },
  page: { title: 'There’s nothing pinned here', body: 'That address doesn’t match a page on this site.' },
  error: { title: 'Your boards couldn’t be opened', body: 'This browser isn’t letting the site read its saved boards. Private windows and blocked site data can cause this. Try reloading the page.' },
};

export function Missing({ kind }: { kind: keyof typeof COPY }) {
  const { title, body } = COPY[kind];
  useScreen(title);
  return (
    <>
    <SiteNav />
    <main className="missing">
      <h1 tabIndex={-1}>{title}</h1>
      <p>{body}</p>
      <a className="btn btn-dark" href="#/">Back to my boards</a>
    </main>
    </>
  );
}
