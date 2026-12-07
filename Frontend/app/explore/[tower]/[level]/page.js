import Link from "next/link";
import { notFound } from "next/navigation";
import FloorOverview from "@/components/floorplan/floor-overview";
import SiteHeader from "@/components/ui/site-header";
import { exteriorHref, getFloor, getFloorApartments } from "@/data/inventory";

export async function generateMetadata({ params }) {
  const { tower, level } = await params;
  const floor = getFloor(tower, level);
  if (!floor) return { title: "Floor unavailable | Aurelis Residences" };
  return { title: "Tower " + floor.tower + ", Level " + floor.level + " | Aurelis Residences" };
}

export default async function FloorPage({ params, searchParams }) {
  const { tower, level } = await params;
  const floor = getFloor(tower, level);
  if (!floor) notFound();

  const apartments = getFloorApartments(floor);
  const { unit } = await searchParams;
  if (unit !== undefined && !apartments.some(({ id }) => id === unit)) notFound();

  return (
    <>
      <SiteHeader solid />
      <main id="main-content" className="property-page">
        <div className="property-page-inner">
          <header className="property-heading">
            <Link className="property-back" href={exteriorHref(floor)}>
              <span aria-hidden="true">←</span> Back to the towers
            </Link>
            <p>Tower {floor.tower}</p>
            <h1>Level {floor.level}</h1>
          </header>
          <FloorOverview apartments={apartments} />
        </div>
      </main>
    </>
  );
}
