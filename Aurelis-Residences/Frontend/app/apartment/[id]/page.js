import Link from "next/link";
import { notFound } from "next/navigation";
import ApartmentFacts, { Availability } from "@/components/property/apartment-facts";
import SiteHeader from "@/components/ui/site-header";
import { floorHref, getApartment } from "@/data/inventory";

export async function generateMetadata({ params }) {
  const apartment = getApartment((await params).id);
  return {
    title: apartment ? "Apartment " + apartment.id + " | Aurelis Residences" : "Apartment unavailable | Aurelis Residences",
  };
}

export default async function ApartmentPage({ params }) {
  const apartment = getApartment((await params).id);
  if (!apartment) notFound();

  return (
    <>
      <SiteHeader solid />
      <main id="main-content" className="property-page">
        <div className="property-page-inner">
          <header className="property-heading">
            <Link
              className="property-back"
              href={floorHref(apartment) + "?unit=" + apartment.id}
            >
              <span aria-hidden="true">←</span> Back to level {apartment.level}
            </Link>
            <p>Tower {apartment.tower} · Level {apartment.level}</p>
            <h1>Apartment {apartment.number}</h1>
          </header>
          <section className="unit-details apartment-preview" aria-labelledby="apartment-type">
            <div className="unit-details-header">
              <p>{apartment.id}</p>
              <Availability available={apartment.available} />
            </div>
            <h2 id="apartment-type">{apartment.type}</h2>
            <ApartmentFacts apartment={apartment} />
            <p className="apartment-note">The detailed apartment plan is coming in the next phase.</p>
          </section>
        </div>
      </main>
    </>
  );
}
