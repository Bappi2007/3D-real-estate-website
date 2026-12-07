import Link from "next/link";

export default function SiteHeader({ solid = false }) {
  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <header className="site-header" data-solid={solid}>
        <Link className="wordmark" href="/" aria-label="Aurelis Residences home">
          <span className="wordmark-icon" aria-hidden="true" />
          <span>Aurelis <small>Residences</small></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/#about">About</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </header>
    </>
  );
}
