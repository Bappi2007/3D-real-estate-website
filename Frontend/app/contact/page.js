import Link from "next/link";
import ContactForm from "@/components/property/contact-form";
import SiteHeader from "@/components/ui/site-header";
import { getApartment } from "@/data/inventory";
import { contactEndpoint, defaultTimezone, propertyDate } from "@/lib/contact";

export const metadata = {
  title: "Contact | Aurelis Residences",
  description: "Private viewing enquiries for Aurelis Residences.",
};

export default async function ContactPage({ searchParams }) {
  const { apartmentId } = await searchParams;
  const apartment = getApartment(apartmentId);
  const selected = apartment?.available ? apartment : null;
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:3001" : undefined);
  const endpoint = contactEndpoint(baseUrl);
  let timezone = process.env.PROJECT_TIMEZONE?.trim() || defaultTimezone;
  let initialDate;
  try {
    initialDate = propertyDate(timezone);
  } catch {
    timezone = defaultTimezone;
    initialDate = propertyDate(timezone);
  }

  return (
    <>
      <SiteHeader solid />
      <main id="main-content" className="property-page viewing-page">
        <div className="property-page-inner viewing-layout">
          <div className="viewing-intro">
            <header className="property-heading">
              <Link className="property-back" href={apartment ? "/apartment/" + apartment.id : "/"}>
                <span aria-hidden="true">←</span>
                {apartment ? "Back to the apartment plan" : "Back to the towers"}
              </Link>
              <h1>Book a viewing</h1>
            </header>
            <p>Share your preferred date and a short message. We’ll use the contact details you provide to follow up.</p>
            {selected && (
              <section className="contact-apartment" aria-labelledby="contact-apartment-title">
                <h2 id="contact-apartment-title">Apartment {selected.id}</h2>
                <p>{selected.type} · Tower {selected.tower} · Level {selected.level}</p>
              </section>
            )}
            {apartment && !selected && <p>Apartment {apartment.id} is unavailable for private viewings.</p>}
            {apartmentId !== undefined && !apartment && <p>The requested apartment could not be found.</p>}
          </div>
          <div>
            <ContactForm
              key={selected?.id ?? "general"}
              endpoint={endpoint}
              apartmentId={selected?.id}
              timezone={timezone}
              initialDate={initialDate}
            />
            <noscript>
              <p className="viewing-feedback">Enable JavaScript to send a viewing request.</p>
            </noscript>
          </div>
        </div>
      </main>
    </>
  );
}
