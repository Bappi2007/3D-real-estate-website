export const towerIds = ["A", "B"];
export const levelNumbers = Array.from({ length: 15 }, (_, index) => index + 1);
export const defaultFloor = { tower: "A", level: 10 };

const layouts = [
  { layoutId: "garden", type: "2 Bed Garden", area: 105, bedrooms: 2, bathrooms: 2, balconies: 1 },
  { layoutId: "corner", type: "3 Bed Corner", area: 145, bedrooms: 3, bathrooms: 3, balconies: 2 },
  { layoutId: "signature", type: "3 Bed Signature", area: 160, bedrooms: 3, bathrooms: 3, balconies: 2 },
  { layoutId: "grand", type: "4 Bed Grand", area: 195, bedrooms: 4, bathrooms: 4, balconies: 3 },
];

export function getFloor(tower, level) {
  const number = Number(level);
  if (
    !towerIds.includes(tower) ||
    !levelNumbers.includes(number) ||
    (typeof level !== "number" && level !== String(number))
  ) {
    return null;
  }
  return { tower, level: number };
}

export function getFloorApartments({ tower, level }) {
  const towerIndex = towerIds.indexOf(tower);
  return layouts.map((layout, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: tower + "-" + level + "-" + number,
      number,
      tower,
      level,
      ...layout,
      available: (level * 3 + towerIndex * 2 + index) % 5 !== 0,
    };
  });
}

export function getApartment(id) {
  if (typeof id !== "string") return null;
  const [tower, level] = id.split("-");
  const floor = getFloor(tower, level);
  return floor ? getFloorApartments(floor).find((apartment) => apartment.id === id) ?? null : null;
}

export function floorHref({ tower, level }) {
  return "/explore/" + tower + "/" + level;
}

export function exteriorHref({ tower, level }) {
  return "/?tower=" + tower + "&level=" + level;
}
