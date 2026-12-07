import Link from "next/link";
import { notFound } from "next/navigation";
import TourViewer from "@/components/tour/tour-viewer";
import ViewingLink from "@/components/property/viewing-link";
import SiteHeader from "@/components/ui/site-header";
import { getApartment } from "@/data/inventory";
import { getTourRoom, tourRooms } from "@/data/rooms";

export async function generateMetadata({ params }) {
  const apartment = getApartment((await params).id);
  return {
    title: apartment ? "360° tour · Apartment " + apartment.id + " | Aurelis Residences" : "Tour unavailable | Aurelis Residences",
  };
}

export default async function TourPage({ params, searchParams }) {
  const apartment = getApartment((await params).id);
  if (!apartment) notFound();

  const { room: roomId = "living" } = await searchParams;
  const room = getTourRoom(apartment, roomId);
  if (!room) notFound();

  const apartmentHref = "/apartment/" + apartment.id;
  const tourHref = apartmentHref + "/tour";

  return (
    <>
      <SiteHeader solid />
      <main id="main-content" className="property-page tour-page">
        <div className="property-page-inner">
          <header className="property-heading tour-heading">
            <div>
              <Link className="property-back" href={apartmentHref}>
                <span aria-hidden="true">←</span> Back to the apartment plan
              </Link>
              <p>Apartment {apartment.id} · {apartment.type}</p>
              <h1>360° room tour</h1>
            </div>
            <ViewingLink apartment={apartment} />
          </header>
          <nav className="tour-rooms" aria-label="Tour rooms">
            {tourRooms.map(({ id, label }) => (
              <Link
                key={id}
                href={id === "living" ? tourHref : tourHref + "?room=" + id}
                aria-current={room.id === id ? "page" : undefined}
                scroll={false}
              >
                {label}
              </Link>
            ))}
          </nav>
          <TourViewer key={apartment.id + "-" + room.id} room={room} />
          <p className="tour-caption">{room.description}</p>
        </div>
      </main>
    </>
  );
}
