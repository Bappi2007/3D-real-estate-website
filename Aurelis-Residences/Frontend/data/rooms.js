import { getApartmentPlan } from "./plans";

export const tourRooms = [
  {
    id: "living",
    label: "Living + Kitchen",
    description: "Daylight enters through full-height glazing beside an open living area and walnut kitchen.",
  },
  {
    id: "bedroom",
    label: "Bedroom",
    description: "The main bedroom has an upholstered bed, built-in storage, and a broad window.",
  },
];

export function getTourRoom(apartment, id) {
  const room = tourRooms.find((item) => item.id === id);
  if (!room) return null;

  const { upperRooms } = getApartmentPlan(apartment.layoutId);
  const living = upperRooms.find(({ kind }) => kind === "living");
  const kitchen = upperRooms.find(({ kind }) => kind === "kitchen");
  const bedroom = upperRooms.find(({ kind }) => kind === "bedroom");
  const isLiving = id === "living";
  const kitchenSide = kitchen.x < living.x ? -1 : 1;

  return {
    ...room,
    width: (isLiving ? living.width + kitchen.width : bedroom.width) / 10,
    depth: (isLiving ? living.depth : bedroom.depth) / 10,
    yaw: isLiving ? 0.16 * kitchenSide : 0.24,
    kitchenSide,
    still: "/images/tours/" + apartment.layoutId + "-" + id + ".webp",
  };
}
