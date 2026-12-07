export function Availability({ available }) {
  return (
    <span className="unit-status" data-available={available}>
      <span aria-hidden="true" />
      {available ? "Available" : "Unavailable"}
    </span>
  );
}

export default function ApartmentFacts({ apartment }) {
  const facts = [
    ["Area", apartment.area + " m²"],
    ["Bedrooms", apartment.bedrooms],
    ["Bathrooms", apartment.bathrooms],
    ["Balconies", apartment.balconies],
  ];

  return (
    <dl className="unit-facts">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
