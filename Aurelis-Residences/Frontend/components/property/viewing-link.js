import Link from "next/link";

export default function ViewingLink({ apartment }) {
  const href = apartment.available ? "/contact?apartmentId=" + apartment.id : "/contact";

  return (
    <Link className="primary-link" href={href}>
      {apartment.available ? "Book a viewing" : "Make a general enquiry"}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}
