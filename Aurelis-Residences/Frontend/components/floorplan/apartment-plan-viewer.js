"use client";

import { useState, useSyncExternalStore } from "react";

const zoomLevels = [100, 150, 200];
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function ApartmentPlanViewer({ children }) {
  const [zoomIndex, setZoomIndex] = useState(0);
  const zoom = zoomLevels[zoomIndex];
  const zoomed = zoomIndex > 0;
  const canZoom = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);

  return (
    <figure className="apartment-plan">
      <div className="apartment-plan-header">
        <h2>Floor plan</h2>
        {canZoom && (
          <div className="plan-zoom" role="group" aria-label="Floor plan zoom">
            <button
              type="button"
              aria-label="Zoom out of floor plan"
              disabled={!zoomed}
              onClick={() => setZoomIndex(zoomIndex - 1)}
            >
              −
            </button>
            <button
              type="button"
              aria-label={"Reset floor plan zoom, current zoom " + zoom + "%"}
              disabled={!zoomed}
              onClick={() => setZoomIndex(0)}
            >
              {zoom}%
            </button>
            <button
              type="button"
              aria-label="Zoom in on floor plan"
              disabled={zoomIndex === zoomLevels.length - 1}
              onClick={() => setZoomIndex(zoomIndex + 1)}
            >
              +
            </button>
          </div>
        )}
      </div>
      <div
        className="plan-viewport"
        role={zoomed ? "region" : undefined}
        aria-label={zoomed ? "Scrollable floor plan" : undefined}
        tabIndex={zoomed ? 0 : undefined}
        data-zoomed={zoomed}
      >
        <div className="plan-image" style={{ width: zoom + "%" }}>{children}</div>
      </div>
      <figcaption className="floor-caption">
        <span>Dimensions are illustrative</span>
        <span><i aria-hidden="true" /> Balcony</span>
      </figcaption>
    </figure>
  );
}
