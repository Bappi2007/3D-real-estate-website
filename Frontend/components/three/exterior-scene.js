"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import { MathUtils, Spherical, Vector3 } from "three";
import TwinTowers from "./twin-towers";

const cameraTarget = [0, 23, 0];
const startingDirection = new Vector3(0.58, 0.34, 1).normalize();
const minDistance = 48;
const minPolarAngle = 0.72;
const maxPolarAngle = Math.PI / 2 - 0.04;
const orbitStep = Math.PI / 12;

function CanvasLifecycle({ onReady, onUnavailable }) {
  const canvas = useThree((state) => state.gl.domElement);
  const firstFrame = useRef(true);

  useEffect(() => {
    function handleContextLoss(event) {
      event.preventDefault();
      onUnavailable();
    }

    canvas.addEventListener("webglcontextlost", handleContextLoss);
    return () => canvas.removeEventListener("webglcontextlost", handleContextLoss);
  }, [canvas, onUnavailable]);

  useFrame(() => {
    if (firstFrame.current) {
      firstFrame.current = false;
      queueMicrotask(onReady);
    }
  });

  return null;
}

function CameraRig({ cameraControlsRef }) {
  const orbit = useRef(null);
  const { camera, gl, invalidate, size } = useThree();
  const aspect = size.width / Math.max(size.height, 1);
  const distance = Math.max(98, 82 / Math.max(aspect, 0.45));
  const maxDistance = Math.max(160, distance * 1.3);

  useLayoutEffect(() => {
    const controls = orbit.current;
    if (!controls) return;

    controls.target.set(...cameraTarget);
    camera.position.copy(startingDirection).multiplyScalar(distance).add(controls.target);
    controls.update();
    controls.saveState();
    invalidate();

    const offset = new Vector3();
    const position = new Spherical();

    cameraControlsRef.current = (action) => {
      if (action === "reset") {
        controls.reset();
      } else {
        offset.copy(camera.position).sub(controls.target);
        position.setFromVector3(offset);

        if (action === "left") position.theta -= orbitStep;
        if (action === "right") position.theta += orbitStep;
        if (action === "in") position.radius *= 0.84;
        if (action === "out") position.radius /= 0.84;

        position.radius = MathUtils.clamp(position.radius, minDistance, maxDistance);
        camera.position.copy(offset.setFromSpherical(position)).add(controls.target);
        controls.update();
      }
      invalidate();
    };

    return () => {
      cameraControlsRef.current = null;
    };
  }, [camera, cameraControlsRef, distance, invalidate, maxDistance]);

  return (
    <OrbitControls
      ref={orbit}
      domElement={gl.domElement}
      enableDamping={false}
      enablePan={false}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      zoomSpeed={0.8}
      rotateSpeed={0.75}
    />
  );
}

export default function ExteriorScene({ floor, onFloorSelect, cameraControlsRef, onReady, onUnavailable }) {
  return (
    <Canvas
      aria-hidden="true"
      shadows
      dpr={[1, 1.5]}
      frameloop="demand"
      camera={{ fov: 43, near: 0.1, far: 310 }}
      style={{ pointerEvents: "inherit" }}
    >
      <color attach="background" args={["#879d95"]} />
      <fog attach="fog" args={["#879d95", 108, 245]} />
      <hemisphereLight args={["#e4f0fa", "#82937a", 1.55]} />
      <directionalLight
        position={[-36, 66, 30]}
        intensity={2.1}
        color="#fff1db"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-49}
        shadow-camera-right={49}
        shadow-camera-top={52}
        shadow-camera-bottom={-49}
        shadow-camera-near={1}
        shadow-camera-far={155}
        shadow-normalBias={0.16}
        shadow-autoUpdate={false}
        shadow-needsUpdate
      />
      <TwinTowers floor={floor} onFloorSelect={onFloorSelect} />
      <CameraRig cameraControlsRef={cameraControlsRef} />
      <CanvasLifecycle onReady={onReady} onUnavailable={onUnavailable} />
    </Canvas>
  );
}
