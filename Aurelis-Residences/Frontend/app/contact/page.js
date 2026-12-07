import Link from "next/link";
import SiteHeader from "@/components/ui/site-header";

export const metadata = {
  title: "Contact | Aurelis Residences",
  description: "Private viewing enquiries for Aurelis Residences.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="contact-page">
        <h1>Book a viewing</h1>
        <p>Private viewing requests will be available here when the enquiry form opens.</p>
        <Link className="primary-link" href="/">
          Explore the residences <span aria-hidden="true">↗</span>
        </Link>
      </main>
    </>
  );
}
