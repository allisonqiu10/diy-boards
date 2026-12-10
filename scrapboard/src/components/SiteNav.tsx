import { href } from '../App';

/** The menu across the top of the home and information pages. */
export function SiteNav({ here }: { here?: 'home' | 'about' }) {
  return (
    <header className="site-top">
      <nav className="site-nav" aria-label="Main">
        <a href={href.shelf} aria-current={here === 'home' ? 'page' : undefined}>my boards</a>
        <a href={href.about} aria-current={here === 'about' ? 'page' : undefined}>how it works</a>
      </nav>
    </header>
  );
}
