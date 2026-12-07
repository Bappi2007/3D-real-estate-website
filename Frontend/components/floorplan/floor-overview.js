"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ApartmentFacts, { Availability } from "@/components/property/apartment-facts";

const mapWidth = 480;
const mapHeight = 322;
const zones = [
  { path: "M36 48H52V34H204V135H36Z", x: 38, y: 49, width: 164, height: 83 },
  { path: "M204 34H428V48H444V135H204Z", x: 206, y: 49, width: 236, height: 83 },
  { path: "M36 187H221V288H51V274H36Z", x: 38, y: 190, width: 181, height: 83 },
  { path: "M221 187H444V274H427V288H221Z", x: 223, y: 190, width: 219, height: 83 },
];

function mapPosition({ x, y, width, height }) {
  return {
    left: (x / mapWidth) * 100 + "%",
    top: (y / mapHeight) * 100 + "%",
    width: (width / mapWidth) * 100 + "%",
    height: (height / mapHeight) * 100 + "%",
  };
}

export default function FloorOverview({ apartments }) {
  const searchParams = useSearchParams();
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);
  const unitId = searchParams.get("unit");
  const selected = apartments.find(({ id }) => id === unitId) ?? apartments[0];
  const preview = apartments.find(({ id }) => id === (hoveredId ?? focusedId)) ?? selected;

  function selectUnit(event, id) {
    event.preventDefault();
    if (id === selected.id) return;
    const url = new URL(window.location.href);
    url.searchParams.set("unit", id);
    window.history.pushState(null, "", url);
  }

  return (
    <section className="floor-overview" aria-label="Floor overview">
      <figure className="floor-figure">
        <div className="floor-diagram" role="group" aria-label="Choose an apartment on the floor map">
          <svg
            viewBox="0 0 480 322"
            aria-hidden="true"
            focusable="false"
            className="floor-drawing"
          >
            <path className="floor-core" d="M36 135H444V187H36Z" />
            {apartments.map((apartment, index) => (
              <path
                key={apartment.id}
                className="floor-zone"
                data-selected={apartment.id === selected.id}
                data-preview={apartment.id === preview.id}
                d={zones[index].path}
              />
            ))}
            <path className="floor-structure" d="M79 34H175M228 34H402M67 288H188M250 288H413M36 65V111M444 65V112M36 207V251M444 204V253" />
            <path className="floor-core-detail" d="M212 147H268V175H212Z M240 147V175 M204 147V175 M276 147V175 M71 161H178 M302 161H409" />
          </svg>
          {apartments.map((apartment, index) => (
            <Link
              className="floor-unit"
              key={apartment.id}
              style={mapPosition(zones[index])}
              href={"?unit=" + apartment.id}
              scroll={false}
              aria-current={apartment.id === selected.id ? "true" : undefined}
              aria-label={"Apartment " + apartment.id + ", " + apartment.type}
              onNavigate={(event) => selectUnit(event, apartment.id)}
              onFocus={() => {
                setHoveredId(null);
                setFocusedId(apartment.id);
              }}
              onBlur={() => setFocusedId(null)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setHoveredId(apartment.id);
              }}
              onPointerLeave={() => {
                setHoveredId((id) => id === apartment.id ? null : id);
              }}
            >
              <strong>{apartment.number}</strong>
              <span>{apartment.type}</span>
            </Link>
          ))}
        </div>
        <figcaption className="floor-caption">
          <span>Illustrative floor layout</span>
          <span><i aria-hidden="true" /> Shared circulation</span>
        </figcaption>
      </figure>
      <aside className="unit-details" aria-label="Apartment details">
        <div className="unit-description" aria-live="polite" aria-atomic="true">
          <div className="unit-details-header">
            <p>{preview.id}</p>
            <Availability available={preview.available} />
          </div>
          <h2>{preview.type}</h2>
          <ApartmentFacts apartment={preview} />
        </div>
        <Link className="primary-link" href={"/apartment/" + selected.id}>
          View apartment {selected.number} <span aria-hidden="true">↗</span>
        </Link>
      </aside>
    </section>
  );
}
