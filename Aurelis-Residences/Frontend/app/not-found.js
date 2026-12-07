import Link from "next/link";
import SiteHeader from "@/components/ui/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="contact-page">
        <h1>Page unavailable</h1>
        <p>Choose a tower and level to continue exploring Aurelis Residences.</p>
        <Link className="primary-link" href="/">
          Back to the towers <span aria-hidden="true">↗</span>
        </Link>
      </main>
    </>
  );
}
