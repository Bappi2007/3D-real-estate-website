import Link from "next/link";
import SiteHeader from "@/components/ui/site-header";
import { getApartment } from "@/data/inventory";

export const metadata = {
  title: "Contact | Aurelis Residences",
  description: "Private viewing enquiries for Aurelis Residences.",
};

export default async function ContactPage({ searchParams }) {
  const { apartmentId } = await searchParams;
  const apartment = getApartment(apartmentId);

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="contact-page">
        <h1>Book a viewing</h1>
        {apartment?.available && (
          <section className="contact-apartment" aria-labelledby="contact-apartment-title">
            <h2 id="contact-apartment-title">Apartment {apartment.id}</h2>
            <p>{apartment.type} · Tower {apartment.tower} · Level {apartment.level}</p>
            <Link href={"/apartment/" + apartment.id}>Back to the apartment plan <span aria-hidden="true">↗</span></Link>
          </section>
        )}
        {apartment && !apartment.available && <p>Apartment {apartment.id} is unavailable for private viewings.</p>}
        {apartmentId !== undefined && !apartment && <p>The requested apartment could not be found.</p>}
        <p>Private viewing requests will be available here when the enquiry form opens.</p>
        <Link className="primary-link" href="/">
          Explore the residences <span aria-hidden="true">↗</span>
        </Link>
      </main>
    </>
  );
}
