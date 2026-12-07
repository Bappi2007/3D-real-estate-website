import { formatMetres, formatSpaceSize } from "@/data/plans";

function Bed({ x, y, width }) {
  const bedWidth = Math.min(width - 18, 18);
  return (
    <g className="plan-fixtures" transform={"translate(" + (x + 4) + " " + (y + 4) + ")"}>
      <rect width={bedWidth} height="20" rx=".7" />
      <rect x="1.5" y="1.5" width={bedWidth - 3} height="5" rx="1" />
      <path d={"M0 8H" + bedWidth} />
      <rect x={width - 12} y={y === 0 ? 0 : 7} width="5" height="15" />
    </g>
  );
}

function BathFixtures({ x, y, width, depth }) {
  return (
    <g className="plan-fixtures" transform={"translate(" + x + " " + y + ")"}>
      <rect x="2" y="2" width="6" height="5" rx=".7" />
      <rect x="2" y={depth - 11} width="8" height="9" />
      <path d={"M2 " + (depth - 11) + "l8 9"} />
      <ellipse cx={width - 6} cy={depth - 7} rx="2.4" ry="3.3" />
    </g>
  );
}

function KitchenFixtures({ x, y, width }) {
  return (
    <g className="plan-fixtures" transform={"translate(" + (x + 2) + " " + (y + 3) + ")"}>
      <rect width={width - 4} height="6" />
      <rect x={width - 10} y="6" width="6" height="19" />
      <rect x="3" y="1.2" width="7" height="3.5" rx=".5" />
      {[0, 1, 2, 3].map((index) => (
        <circle key={index} cx={width - 8.4 + index % 2 * 2.6} cy={9 + Math.floor(index / 2) * 2.8} r=".8" />
      ))}
    </g>
  );
}

function LivingFixtures({ x, y, width }) {
  return (
    <g className="plan-fixtures" transform={"translate(" + x + " " + y + ")"}>
      <rect x="4" y="5" width="20" height="8" rx="1" />
      <path d="M5 8H23M11 8V12M17 8V12" />
      <rect x="9" y="16" width="10" height="4.5" rx="1" />
      <rect x={width - 15} y="6" width="9" height="15" rx="2" />
      <path d={"M" + (width - 18) + " 9v4m0 2v4m15-10v4m0 2v4"} />
    </g>
  );
}

const fixtures = {
  bedroom: Bed,
  bathroom: BathFixtures,
  kitchen: KitchenFixtures,
  living: LivingFixtures,
};

function SpaceLabel({ space }) {
  const { name, shortName, kind, x, y, width, depth } = space;
  const centreX = x + width / 2;
  const centreY = y + depth * (kind === "bedroom" || kind === "living" ? .61 : .5);
  const labelTransform = kind === "balcony" && space.edge !== "top"
    ? "rotate(-90 " + centreX + " " + centreY + ")"
    : undefined;

  return (
    <g transform={labelTransform} textAnchor="middle">
      <text className="plan-room-label" x={centreX} y={centreY}>{name}</text>
      <text className="plan-room-short" x={centreX} y={centreY}>{shortName}</text>
      {kind !== "hall" && kind !== "entry" && (
        <text className="plan-room-size" x={centreX} y={centreY + 3.5}>{formatSpaceSize(space)}</text>
      )}
    </g>
  );
}

function SwingDoor({ x, y, opensUp = false, size = 8 }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(1 " + (opensUp ? -1 : 1) + ")"}>
      <path className="plan-opening" d={"M0 0H" + size} />
      <path className="plan-door" d={"M0 0V" + size + "M0 " + size + "A" + size + " " + size + " 0 0 0 " + size + " 0"} />
    </g>
  );
}

function Glazing({ x, y, length, vertical = false }) {
  return (
    <g transform={"translate(" + x + " " + y + ")" + (vertical ? " rotate(90)" : "")}>
      <path className="plan-opening" d={"M0 0H" + length} />
      <path className="plan-glazing" d={"M0 -.54H" + length + "M0 .54H" + length} />
    </g>
  );
}

function AccessAndWindows({ plan }) {
  const { width, depth, upperRooms, lowerRooms, hall, balconies } = plan;
  const entry = lowerRooms.find(({ kind }) => kind === "entry");
  const opening = upperRooms.find(({ kind }) => kind === "living");
  const kitchen = upperRooms.find(({ kind }) => kind === "kitchen");
  const kitchenEdge = Math.max(kitchen.x, opening.x);
  const hallBottom = hall.y + hall.depth;

  return (
    <>
      <path className="plan-opening" d={"M" + kitchenEdge + " 9V" + (hall.y - 9)} />
      {upperRooms.filter(({ kind }) => kind !== "kitchen").map((space) => (
        <SwingDoor key={space.name} x={space.x + space.width - 11} y={hall.y} opensUp />
      ))}
      {lowerRooms.filter(({ kind }) => kind !== "entry").map((space) => (
        <SwingDoor key={space.name} x={space.x + space.width - 11} y={hallBottom} />
      ))}
      <path className="plan-opening" d={"M" + (entry.x + 1) + " " + hallBottom + "h" + (entry.width - 2)} />
      <SwingDoor x={entry.x + 2} y={depth} opensUp size={10} />
      <path className="plan-entry-arrow" d={"M" + (entry.x + 7) + " " + (depth + 6) + "v-3m-1.6 1.5 1.6-1.5 1.6 1.5"} />
      {upperRooms.filter((space) => !balconies.some((balcony) => (
        balcony.edge === "top" && balcony.x < space.x + space.width && balcony.x + balcony.width > space.x
      ))).map((space) => (
        <Glazing key={space.name} x={space.x + space.width * .24} y={0} length={space.width * .53} />
      ))}
      {lowerRooms.filter(({ kind }) => kind === "bedroom").map((space) => {
        const edge = space.x === 0 ? "left" : "right";
        if (balconies.some((balcony) => balcony.edge === edge && balcony.y + balcony.depth > space.y)) return null;
        return <Glazing key={space.name} x={edge === "left" ? 0 : width} y={space.y + 9} length={space.depth - 18} vertical />;
      })}
      {balconies.map((space) => (
        space.edge === "top"
          ? <Glazing key={space.name} x={space.x + space.width * .3} y={0} length={space.width * .4} />
          : <Glazing key={space.name} x={space.edge === "left" ? 0 : width} y={space.y + space.depth * .3} length={space.depth * .4} vertical />
      ))}
    </>
  );
}

function Dimensions({ width, depth, left, top }) {
  const x = left - 7;
  const y = top - 6;
  const alongTop = "M0 " + y + "H" + width + "M0 " + (y - 2) + "v4M" + width + " " + (y - 2) + "v4";
  const alongSide = "M" + x + " 0V" + depth + "M" + (x - 2) + " 0h4M" + (x - 2) + " " + depth + "h4";
  return (
    <g className="plan-dimensions">
      <path d={alongTop + alongSide} />
      <text x={width / 2} y={y - 1.6} textAnchor="middle">{formatMetres(width) + " m"}</text>
      <text
        x={x - 1.8}
        y={depth / 2}
        textAnchor="middle"
        transform={"rotate(-90 " + (x - 1.8) + " " + depth / 2 + ")"}
      >
        {formatMetres(depth) + " m"}
      </text>
    </g>
  );
}

export default function ApartmentDrawing({ plan, apartment }) {
  const { width, depth, balconies, spaces } = plan;
  const left = Math.min(0, ...balconies.map(({ x }) => x));
  const top = Math.min(0, ...balconies.map(({ y }) => y));
  const right = Math.max(width, ...balconies.map(({ x, width: balconyWidth }) => x + balconyWidth));
  const titleId = apartment.id + "-plan-title";
  const descriptionId = apartment.id + "-plan-description";

  return (
    <svg
      className="apartment-drawing"
      viewBox={[left - 13, top - 12, right - left + 19, depth - top + 21].join(" ")}
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <title id={titleId}>{apartment.type + " floor plan for apartment " + apartment.id}</title>
      <desc id={descriptionId}>Top-down drawing with the entrance at the bottom. Room names and illustrative dimensions also appear in the room list.</desc>
      {spaces.map((space) => (
        <rect
          key={space.name}
          className="plan-space"
          data-kind={space.kind}
          x={space.x}
          y={space.y}
          width={space.width}
          height={space.depth}
        />
      ))}
      <rect className="plan-envelope" width={width} height={depth} />
      <Dimensions width={width} depth={depth} left={left} top={top} />
      <AccessAndWindows plan={plan} />
      {spaces.map((space) => {
        const Fixture = fixtures[space.kind];
        return (
          <g key={space.name}>
            {Fixture && <Fixture {...space} />}
            <SpaceLabel space={space} />
          </g>
        );
      })}
    </svg>
  );
}
