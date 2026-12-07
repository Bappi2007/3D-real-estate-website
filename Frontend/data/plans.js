const bedroom = (number, width) => ({ name: "Bedroom " + number, shortName: "Bed " + number, kind: "bedroom", width });
const bathroom = (number, width) => ({ name: "Bathroom " + number, shortName: "Bath " + number, kind: "bathroom", width });
const living = (width) => ({ name: "Living & dining", shortName: "Living", kind: "living", width });
const kitchen = (width) => ({ name: "Kitchen", shortName: "Kitchen", kind: "kitchen", width });
const entry = { name: "Entry", shortName: "Entry", kind: "entry", width: 14 };

// Model coordinates are decimetres. The entry is at the bottom of each drawing.
const layouts = {
  garden: {
    upper: [bedroom(1, 40), living(44), kitchen(26)],
    lower: [bathroom(1, 21), bathroom(2, 21), entry, bedroom(2, 54)],
    upperDepth: 48,
    hallDepth: 12,
    lowerDepth: 36,
    balconies: [{ edge: "top", offset: 46, length: 42, projection: 16 }],
  },
  corner: {
    upper: [bedroom(1, 42), living(64), kitchen(32)],
    lower: [bedroom(2, 34), bathroom(1, 20), entry, bathroom(2, 19), bathroom(3, 19), bedroom(3, 32)],
    upperDepth: 55,
    hallDepth: 14,
    lowerDepth: 36,
    balconies: [
      { edge: "top", offset: 48, length: 48, projection: 18 },
      { edge: "right", offset: 72, length: 29, projection: 17 },
    ],
  },
  signature: {
    upper: [bedroom(1, 46), kitchen(30), living(78)],
    lower: [bedroom(2, 38), bathroom(1, 21), bathroom(2, 21), entry, bathroom(3, 21), bedroom(3, 39)],
    upperDepth: 54,
    hallDepth: 13,
    lowerDepth: 37,
    balconies: [
      { edge: "left", offset: 8, length: 36, projection: 19 },
      { edge: "top", offset: 80, length: 56, projection: 20 },
    ],
  },
  grand: {
    upper: [bedroom(1, 43), living(63), kitchen(28), bedroom(2, 34)],
    lower: [bedroom(3, 34), bathroom(1, 20), bathroom(2, 20), entry, bathroom(3, 22), bathroom(4, 22), bedroom(4, 36)],
    upperDepth: 55,
    hallDepth: 14,
    lowerDepth: 47,
    balconies: [
      { edge: "top", offset: 4, length: 35, projection: 17 },
      { edge: "top", offset: 52, length: 51, projection: 20 },
      { edge: "right", offset: 75, length: 36, projection: 19 },
    ],
  },
};

function positionRooms(rooms, y, depth) {
  let x = 0;
  return rooms.map((room) => {
    const positioned = { ...room, x, y, depth };
    x += room.width;
    return positioned;
  });
}

function positionBalcony({ edge, offset, length, projection }, width, index) {
  const name = "Balcony " + (index + 1);
  if (edge === "top") {
    return { name, shortName: name, kind: "balcony", edge, x: offset, y: -projection, width: length, depth: projection };
  }
  return {
    name, shortName: name, kind: "balcony", edge, x: edge === "left" ? -projection : width, y: offset,
    width: projection, depth: length,
  };
}

export function getApartmentPlan(layoutId) {
  const layout = layouts[layoutId];
  const { upper, lower, upperDepth, hallDepth, lowerDepth } = layout;
  const width = upper.reduce((total, room) => total + room.width, 0);
  const depth = upperDepth + hallDepth + lowerDepth;
  const upperRooms = positionRooms(upper, 0, upperDepth);
  const lowerRooms = positionRooms(lower, upperDepth + hallDepth, lowerDepth);
  const hall = { name: "Hall", shortName: "Hall", kind: "hall", x: 0, y: upperDepth, width, depth: hallDepth };
  const balconies = layout.balconies.map((balcony, index) => positionBalcony(balcony, width, index));

  return {
    width, depth, upperRooms, lowerRooms, hall, balconies,
    spaces: [...upperRooms, hall, ...lowerRooms, ...balconies],
  };
}

export function formatMetres(length) {
  return (length / 10).toFixed(1);
}

export function formatSpaceSize({ width, depth }) {
  return formatMetres(width) + " × " + formatMetres(depth) + " m";
}
