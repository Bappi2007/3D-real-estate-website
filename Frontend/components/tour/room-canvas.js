"use client";

import { createRoot, extend, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useLayoutEffect, useRef } from "react";
import {
  BoxGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import RoomInterior from "./room-interior";

class RoomSceneBoundary extends Component {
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

function FixedCamera({ viewRef, updateCameraRef, onReady }) {
  const { camera, invalidate } = useThree();
  const firstFrame = useRef(true);

  useLayoutEffect(() => {
    updateCameraRef.current = () => {
      const { yaw, pitch, fov } = viewRef.current;
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      camera.fov = fov;
      camera.updateProjectionMatrix();
      invalidate();
    };

    updateCameraRef.current();
    return () => { updateCameraRef.current = null; };
  }, [camera, invalidate, updateCameraRef, viewRef]);

  useFrame(() => {
    if (firstFrame.current) {
      firstFrame.current = false;
      queueMicrotask(onReady);
    }
  });

  return null;
}

export default function RoomCanvas({ room, viewRef, updateCameraRef, onReady, onUnavailable }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas.parentElement;
    let context;
    try {
      context = canvas.getContext("webgl2", { alpha: false, antialias: true });
    } catch {
      onUnavailable();
      return;
    }
    if (!context) {
      onUnavailable();
      return;
    }

    extend({
      BoxGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
      Mesh, MeshBasicMaterial, MeshStandardMaterial, RoundedBoxGeometry, SphereGeometry,
    });

    const root = createRoot(canvas);
    let active = true;
    let observer;

    function handleContextLoss(event) {
      event.preventDefault();
      if (active) onUnavailable();
    }

    canvas.addEventListener("webglcontextlost", handleContextLoss);
    const { width, height } = container.getBoundingClientRect();

    root.configure({
      gl: (defaults) => new WebGLRenderer({ ...defaults, context, alpha: false }),
      size: { width, height, top: 0, left: 0 },
      dpr: [1, 1.5],
      frameloop: "demand",
      shadows: "percentage",
      camera: { position: [0, 1.58, 0], fov: 62, near: 0.035, far: 55 },
    }).then(() => {
      if (!active) return;
      const store = root.render(
        <RoomSceneBoundary onUnavailable={onUnavailable}>
          <RoomInterior room={room} />
          <FixedCamera viewRef={viewRef} updateCameraRef={updateCameraRef} onReady={() => active && onReady()} />
        </RoomSceneBoundary>,
      );
      observer = new ResizeObserver(([entry]) => {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) store.getState().setSize(width, height);
      });
      observer.observe(container);
    }).catch(() => {
      if (active) onUnavailable();
    });

    return () => {
      active = false;
      observer?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLoss);
      root.unmount();
    };
  }, [onReady, onUnavailable, room, updateCameraRef, viewRef]);

  return <canvas ref={canvasRef} />;
}
