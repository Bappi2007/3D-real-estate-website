import Link from "next/link";
import { notFound } from "next/navigation";
import ApartmentDrawing from "@/components/floorplan/apartment-drawing";
import ApartmentPlanViewer from "@/components/floorplan/apartment-plan-viewer";
import ApartmentFacts, { Availability } from "@/components/property/apartment-facts";
import ViewingLink from "@/components/property/viewing-link";
import SiteHeader from "@/components/ui/site-header";
import { floorHref, getApartment } from "@/data/inventory";
import { formatSpaceSize, getApartmentPlan } from "@/data/plans";

export async function generateMetadata({ params }) {
  const apartment = getApartment((await params).id);
  return {
    title: apartment ? "Apartment " + apartment.id + " | Aurelis Residences" : "Apartment unavailable | Aurelis Residences",
  };
}

export default async function ApartmentPage({ params }) {
  const apartment = getApartment((await params).id);
  if (!apartment) notFound();

  const plan = getApartmentPlan(apartment.layoutId);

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
          <div className="apartment-layout">
            <ApartmentPlanViewer>
              <ApartmentDrawing plan={plan} apartment={apartment} />
            </ApartmentPlanViewer>
            <section className="unit-details" aria-labelledby="apartment-type">
              <div className="unit-details-header">
                <p>{apartment.id}</p>
                <Availability available={apartment.available} />
              </div>
              <h2 id="apartment-type">{apartment.type}</h2>
              <ApartmentFacts apartment={apartment} />
              <div className="apartment-actions">
                <ViewingLink apartment={apartment} />
                <Link className="tour-plan-link" href={"/apartment/" + apartment.id + "/tour"}>
                  Take the 360° tour <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </section>
          </div>
          <section className="room-schedule" aria-labelledby="room-schedule-title">
            <h2 id="room-schedule-title">Room dimensions</h2>
            <dl>
              {plan.spaces.map((space) => (
                <div key={space.name}>
                  <dt>{space.name}</dt>
                  <dd>{formatSpaceSize(space)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
    </>
  );
}
