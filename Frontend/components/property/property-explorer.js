"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";
import ExteriorViewer from "@/components/three/exterior-viewer";
import { defaultFloor, floorHref, getFloor, levelNumbers, towerIds } from "@/data/inventory";

export default function PropertyExplorer({ children }) {
  const searchParams = useSearchParams();
  const floor = getFloor(
    searchParams.get("tower") ?? defaultFloor.tower,
    searchParams.get("level") ?? defaultFloor.level,
  ) ?? defaultFloor;

  const selectFloor = useCallback((tower, level) => {
    const url = new URL(window.location.href);
    const currentTower = url.searchParams.get("tower") ?? defaultFloor.tower;
    const currentLevel = url.searchParams.get("level") ?? String(defaultFloor.level);
    const nextTower = tower ?? currentTower;
    const nextLevel = level === undefined ? currentLevel : String(level);
    if (currentTower === nextTower && currentLevel === nextLevel) return;

    url.searchParams.set("tower", nextTower);
    url.searchParams.set("level", nextLevel);
    window.history.pushState(null, "", url);
  }, []);

  return (
    <>
      <ExteriorViewer floor={floor} onFloorSelect={selectFloor} />
      {children}
      <form className="floor-picker" action="/" method="get" aria-label="Explore the towers">
        <p className="floor-picker-title" aria-live="polite">
          Tower {floor.tower} <span aria-hidden="true">·</span> Level {floor.level}
        </p>
        <div className="floor-picker-controls">
          <label className="floor-picker-field">
            <span className="sr-only">Tower</span>
            <select
              name="tower"
              value={floor.tower}
              onChange={(event) => selectFloor(event.target.value)}
            >
              {towerIds.map((tower) => <option key={tower} value={tower}>Tower {tower}</option>)}
            </select>
          </label>
          <label className="floor-picker-field">
            <span className="sr-only">Level</span>
            <select
              name="level"
              value={floor.level}
              onChange={(event) => selectFloor(undefined, Number(event.target.value))}
            >
              {levelNumbers.map((level) => <option key={level} value={level}>Level {level}</option>)}
            </select>
          </label>
          <Link className="floor-picker-link" href={floorHref(floor)}>
            View floor plan <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <noscript>
          <button className="floor-picker-submit" type="submit">Update selection</button>
        </noscript>
      </form>
    </>
  );
}
