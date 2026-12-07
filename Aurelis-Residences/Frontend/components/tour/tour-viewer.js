"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState, useSyncExternalStore } from "react";

const RoomCanvas = dynamic(() => import("./room-canvas"), { ssr: false });
const turnStep = Math.PI / 12;
const pitchLimit = Math.PI * 0.46;
const sensitivity = 0.006;
const subscribe = () => () => {};
const browserSnapshot = () => true;
const serverSnapshot = () => false;

const controls = [
  ["ArrowLeft", "Look left", "←"],
  ["ArrowRight", "Look right", "→"],
  ["ArrowUp", "Look up", "↑"],
  ["ArrowDown", "Look down", "↓"],
  ["+", "Zoom in", "+"],
  ["-", "Zoom out", "−"],
  ["Home", "Reset room view", "Reset"],
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function startingView(room) {
  return { yaw: room.yaw, pitch: -0.19, fov: 62 };
}

export default function TourViewer({ room }) {
  const [status, setStatus] = useState("loading");
  const hydrated = useSyncExternalStore(subscribe, browserSnapshot, serverSnapshot);
  const [attempt, setAttempt] = useState(0);
  const [touchActive, setTouchActive] = useState(false);
  const viewRef = useRef(startingView(room));
  const updateCameraRef = useRef(null);
  const drag = useRef(null);
  const touchToggle = useRef(null);
  const closedWithTouch = useRef(false);

  const onReady = useCallback(() => setStatus((current) => current === "loading" ? "ready" : current), []);
  const onUnavailable = useCallback(() => {
    setStatus("unavailable");
    setTouchActive(false);
  }, []);

  function rotate(yaw, pitch) {
    const view = viewRef.current;
    view.yaw = (view.yaw + yaw) % (Math.PI * 2);
    view.pitch = clamp(view.pitch + pitch, -pitchLimit, pitchLimit);
    updateCameraRef.current?.();
  }

  function perform(action) {
    switch (action) {
      case "ArrowLeft":
        rotate(turnStep, 0);
        break;
      case "ArrowRight":
        rotate(-turnStep, 0);
        break;
      case "ArrowUp":
        rotate(0, turnStep);
        break;
      case "ArrowDown":
        rotate(0, -turnStep);
        break;
      case "+":
      case "=":
      case "-":
        viewRef.current.fov = clamp(viewRef.current.fov + (action === "-" ? 7 : -7), 40, 80);
        updateCameraRef.current?.();
        break;
      case "Home":
        viewRef.current = startingView(room);
        updateCameraRef.current?.();
        break;
    }
  }

  function beginDrag(event) {
    if (!event.isPrimary || event.button !== 0 || (event.pointerType === "touch" && !touchActive)) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    rotate((event.clientX - previous.x) * sensitivity, (event.clientY - previous.y) * sensitivity);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endDrag(event) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  function useKeyboard(event) {
    if (!controls.some(([key]) => key === event.key) && event.key !== "=") return;
    event.preventDefault();
    perform(event.key);
  }

  function closeTouchModeOnRelease(event) {
    if (!touchActive || event.pointerType !== "touch") return;
    const releasedOver = document.elementFromPoint(event.clientX, event.clientY);
    if (!event.currentTarget.contains(releasedOver)) return;

    // Browsers may suppress the click that follows a completed touch drag.
    closedWithTouch.current = true;
    setTouchActive(false);
  }

  function toggleTouchMode(event) {
    const alreadyClosed = closedWithTouch.current && event.detail > 0;
    closedWithTouch.current = false;
    if (!alreadyClosed) setTouchActive((active) => !active);
  }

  function retry() {
    viewRef.current = startingView(room);
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  return (
    <div
      className="tour-viewer"
      data-status={status}
      data-touch-active={touchActive}
      onKeyDown={(event) => {
        if (event.key === "Escape" && touchActive) {
          setTouchActive(false);
          touchToggle.current?.focus();
        }
      }}
    >
      <div className="tour-viewport">
        <Image
          className="tour-poster"
          src={room.still}
          alt={room.description}
          aria-hidden={status === "ready" || undefined}
          fill
          unoptimized
          sizes="(max-width: 700px) 95vw, 1200px"
        />
        {status !== "unavailable" && (
          <div className="tour-scene" aria-hidden="true">
            <RoomCanvas
              key={attempt}
              room={room}
              viewRef={viewRef}
              updateCameraRef={updateCameraRef}
              onReady={onReady}
              onUnavailable={onUnavailable}
            />
          </div>
        )}
        {status === "ready" && (
          <div
            className="tour-surface"
            tabIndex={0}
            role="group"
            aria-label={room.label + " 360-degree view"}
            aria-describedby="tour-keyboard-hint"
            onKeyDown={useKeyboard}
            onPointerDown={beginDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
          />
        )}
      </div>
      {status === "ready" && (
        <div className="tour-toolbar">
          <p id="tour-keyboard-hint">Drag or use the arrow keys to look around.</p>
          <button
            className="tour-touch-toggle"
            type="button"
            ref={touchToggle}
            aria-pressed={touchActive}
            onPointerDown={() => { closedWithTouch.current = false; }}
            onPointerUp={closeTouchModeOnRelease}
            onClick={toggleTouchMode}
          >
            {touchActive ? "Done" : "Enable touch drag"}
          </button>
          <div className="tour-controls" role="group" aria-label="Room view controls">
            {controls.map(([key, label, symbol]) => (
              <button key={key} type="button" aria-label={label} title={label} onClick={() => perform(key)}>
                {symbol}
              </button>
            ))}
          </div>
        </div>
      )}
      {hydrated && status === "loading" && (
        <div className="tour-toolbar">
          <p role="status">Loading the 3D room…</p>
        </div>
      )}
      {status === "unavailable" && (
        <div className="tour-toolbar">
          <p role="status">Showing a still view of this room.</p>
          <button className="tour-retry" type="button" onClick={retry}>Retry 3D view</button>
        </div>
      )}
    </div>
  );
}
