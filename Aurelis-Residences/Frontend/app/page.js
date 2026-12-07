import Link from "next/link";
import ExteriorViewer from "@/components/three/exterior-viewer";
import SiteHeader from "@/components/ui/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <ExteriorViewer />
          <div className="hero-content">
            <h1 id="hero-title">
              Aurelis
              <em>Residences</em>
            </h1>
            <p>Elevated Living. Exceptional Perspectives.</p>
            <Link className="primary-link" href="/contact">
              Book a viewing <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
        <section id="about" className="about" aria-labelledby="about-title">
          <h2 id="about-title">About Aurelis</h2>
          <p>
            Two fifteen-storey residences rise from a shared landscaped podium.
            Deep balconies frame the views, while garden paths connect the
            towers at ground level.
          </p>
          <p className="property-note">A fictional development. Architecture and dimensions are illustrative.</p>
        </section>
      </main>
    </>
  );
}
