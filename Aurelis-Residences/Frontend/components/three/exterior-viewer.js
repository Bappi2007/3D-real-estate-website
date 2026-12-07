"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useRef, useState } from "react";

const ExteriorScene = dynamic(() => import("./exterior-scene"), { ssr: false });

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onUnavailable();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const cameraActions = [
  ["left", "Rotate left", "←"],
  ["right", "Rotate right", "→"],
  ["in", "Zoom in", "+"],
  ["out", "Zoom out", "−"],
  ["reset", "Reset view", "Reset"],
];

export default function ExteriorViewer({ floor, onFloorSelect }) {
  const cameraControlsRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [touchActive, setTouchActive] = useState(false);
  const touchButton = useRef(null);

  const showScene = useCallback(() => setStatus("ready"), []);
  const showFallback = useCallback(() => {
    setStatus("unavailable");
    setTouchActive(false);
  }, []);

  function retry() {
    setAttempt((value) => value + 1);
    setStatus("loading");
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && touchActive) {
      setTouchActive(false);
      touchButton.current?.focus();
    }
  }

  return (
    <div
      className="exterior-viewer"
      role="group"
      aria-label="Exterior view of the two Aurelis towers"
      data-scene={status}
      data-touch-active={touchActive}
      onKeyDown={handleKeyDown}
    >
      <div className="exterior-figure">
        <div className="exterior-poster" />
        {status !== "unavailable" && (
          <div className="exterior-canvas">
            <SceneBoundary key={attempt} onUnavailable={showFallback}>
              <ExteriorScene
                floor={floor}
                onFloorSelect={onFloorSelect}
                cameraControlsRef={cameraControlsRef}
                onReady={showScene}
                onUnavailable={showFallback}
              />
            </SceneBoundary>
          </div>
        )}
      </div>
      <div className="exterior-toolbar">
        {status === "ready" && (
          <>
            <p className="orbit-hint">Drag to orbit · Scroll to zoom</p>
            <button
              className="touch-toggle"
              ref={touchButton}
              type="button"
              aria-pressed={touchActive}
              onClick={() => setTouchActive((active) => !active)}
            >
              {touchActive ? "Done" : "Explore in 3D"}
            </button>
            <div className="camera-buttons" role="group" aria-label="Camera controls">
              {cameraActions.map(([action, label, symbol]) => (
                <button
                  key={action}
                  type="button"
                  title={label}
                  aria-label={label}
                  onClick={() => cameraControlsRef.current?.(action)}
                >
                  {symbol}
                </button>
              ))}
            </div>
          </>
        )}
        {status === "unavailable" && (
          <>
            <p role="status">Showing the still exterior view</p>
            <button className="retry-button" type="button" onClick={retry}>Retry 3D view</button>
          </>
        )}
      </div>
    </div>
  );
}
