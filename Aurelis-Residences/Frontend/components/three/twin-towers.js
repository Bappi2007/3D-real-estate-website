"use client";

import { Edges } from "@react-three/drei";
import { useLayoutEffect, useRef, useState } from "react";
import { BoxGeometry, MeshBasicMaterial, Object3D } from "three";
import { levelNumbers, towerIds } from "@/data/inventory";

const storeys = levelNumbers.length;
const storeyHeight = 3.2;
const podiumHeight = 1;
const towerWidth = 20.8;
const towerDepth = 17.4;
const glassFinishes = ["glassBlue", "glassGray", "glassTeal", "glassLight"];

const finishes = {
  terrain: { color: "#596e60", castShadow: false },
  platform: { color: "#72816c" },
  lawn: { color: "#64795c", castShadow: false },
  walk: { color: "#c7bdab", castShadow: false },
  gravel: { color: "#a59b86", castShadow: false },
  stone: { color: "#c6b6a2" },
  roof: { color: "#828779" },
  bronze: { color: "#8e7659", roughness: 0.52, metalness: 0.22 },
  mullion: { color: "#3b4b4c", roughness: 0.56 },
  glassBlue: { color: "#677f84", roughness: 0.35, metalness: 0.14 },
  glassGray: { color: "#50686e", roughness: 0.4, metalness: 0.15 },
  glassTeal: { color: "#728b85", roughness: 0.31, metalness: 0.12 },
  glassLight: { color: "#93a4a1", roughness: 0.31, metalness: 0.14 },
  water: { color: "#6b9995", roughness: 0.24, metalness: 0.15, castShadow: false },
  bark: { color: "#6a6048", shape: "trunk" },
  evergreen: { color: "#405d46", shape: "foliage" },
  olive: { color: "#627854", shape: "foliage" },
  sage: { color: "#778662", shape: "foliage" },
};

function addBlock(batches, finish, x, y, z, width, height, depth, yaw = 0) {
  batches[finish].push([x, y, z, width, height, depth, yaw]);
}

function towerGeometry(tower, level) {
  const blocks = Object.fromEntries(Object.keys(finishes).map((finish) => [finish, []]));
  const add = addBlock.bind(null, blocks);
  const y = level * storeyHeight + podiumHeight - storeyHeight / 2;
  const base = y - storeyHeight / 2;
  const ceiling = y + storeyHeight / 2;
  const halfWidth = towerWidth / 2;
  const halfDepth = towerDepth / 2;

  add("mullion", 0, y, 0, towerWidth - 0.34, storeyHeight, towerDepth - 0.32);
  add("stone", 0, base + 0.13, 0, towerWidth + 0.42, 0.26, towerDepth + 0.44);
  add("bronze", 0, base + 0.32, 0, towerWidth + 0.24, 0.11, towerDepth + 0.26);

  for (const side of [-1, 1]) {
    for (let bay = 0; bay < 8; bay++) {
      const x = (bay - 3.5) * 2.55;
      const finish = glassFinishes[(bay + level * 3 + tower + (side === 1 ? 1 : 2)) % 4];
      add(finish, x, y + 0.1, side * halfDepth, 2.44, 2.52, 0.18);
      add("mullion", x + 1.25, y + 0.12, side * (halfDepth + 0.08), 0.11, 2.65, 0.15);
    }

    for (let bay = 0; bay < 6; bay++) {
      const z = (bay - 2.5) * 2.78;
      const finish = glassFinishes[(bay * 3 + level + tower * 2 + (side === 1 ? 1 : 0)) % 4];
      add(finish, side * halfWidth, y + 0.1, z, 0.18, 2.52, 2.68);
      add("mullion", side * (halfWidth + 0.08), y + 0.12, z + 1.36, 0.15, 2.65, 0.11);
    }
  }

  for (const x of [-halfWidth, halfWidth]) {
    for (const z of [-halfDepth, halfDepth]) {
      add("stone", x, y, z, 0.57, storeyHeight, 0.55);
    }
  }

  add("bronze", -2.52, y, halfDepth + 0.13, 0.28, storeyHeight, 0.31);
  add("bronze", 2.52, y, -halfDepth - 0.13, 0.28, storeyHeight, 0.31);

  const balconyX = (tower === 0 ? -1 : 1) * (level % 4 === 0 ? 5.4 : 6.7);
  add("stone", balconyX, base + 0.21, halfDepth + 0.84, 6.8, 0.29, 1.85);
  add("glassLight", balconyX, base + 0.73, halfDepth + 1.76, 6.69, 0.82, 0.10);
  add("bronze", balconyX, base + 1.17, halfDepth + 1.76, 6.79, 0.08, 0.15);

  for (const side of [-1, 1]) {
    add("glassTeal", balconyX + side * 3.35, base + 0.73, halfDepth + 0.88, 0.10, 0.82, 1.8);
  }

  if (level === storeys) {
    add("stone", 0, ceiling + 0.23, 0, towerWidth + 0.6, 0.46, towerDepth + 0.6);
    add("roof", 0, ceiling + 0.59, 0, towerWidth - 0.7, 0.33, towerDepth - 0.7);
    add("stone", -1.8, ceiling + 1.01, -0.8, 8.2, 0.9, 6.2);
    add("bronze", -1.8, ceiling + 1.5, -0.8, 8.5, 0.14, 6.5);
    for (const side of [-1, 1]) {
      add("bronze", 0, ceiling + 0.65, side * halfDepth, towerWidth + 0.2, 0.31, 0.17);
      add("bronze", side * halfWidth, ceiling + 0.65, 0, 0.17, 0.31, towerDepth);
    }
  }

  return blocks;
}

const towerLevels = [0, 1].map((tower) =>
  levelNumbers.map((level) => towerGeometry(tower, level)),
);

// Batch the façade across both towers by finish, while preserving each floor's
// world-space identity for the Phase 3 selection geometry.
const towers = [
  { id: towerIds[0], x: -15.7, z: -3.3 },
  { id: towerIds[1], x: 15.7, z: 3.3 },
];

const exteriorBatches = Object.fromEntries(Object.keys(finishes).map((finish) => [finish, []]));
const levels = towers.flatMap(({ id, x, z }, towerIndex) =>
  towerLevels[towerIndex].map((floor, index) => {
    for (const [finish, parts] of Object.entries(floor)) {
      for (const [localX, y, localZ, width, height, depth, yaw] of parts) {
        addBlock(exteriorBatches, finish, x + localX, y, z + localZ, width, height, depth, yaw);
      }
    }
    return { tower: id, level: index + 1, x, y: podiumHeight + (index + 0.5) * storeyHeight, z };
  }),
);


const plant = addBlock.bind(null, exteriorBatches);

plant("terrain", 0, -0.85, 0, 265, 0.3, 265);
plant("platform", 0, -0.31, 0, 88, 0.72, 64);
plant("stone", 0, 0.37, 0, 60, 0.74, 35);
plant("roof", 0, 0.78, 0, 59.5, 0.22, 34.5);
plant("walk", 0, 0.94, 0, 11, 0.18, 34.5);
plant("walk", 0, 0.38, 23, 45, 0.19, 5.4);
plant("walk", 0, 0.4, 27, 9.5, 0.22, 10);
plant("walk", 33, 0.16, 0, 2.2, 0.2, 61);
plant("walk", -33, 0.16, 0, 2.2, 0.2, 61);
plant("gravel", 0, 0.10, 30, 86, 0.12, 2);
plant("gravel", 0, 0.10, -30, 86, 0.12, 2);

for (const side of [-1, 1]) {
  plant("lawn", side * 20.5, 0.24, 24.9, 21, 0.6, 8);
  plant("lawn", side * 37.8, 0.16, 0, 5.3, 0.25, 57.6);
  plant("lawn", side * 17.6, 0.17, -23.1, 27.5, 0.25, 8.4);
  plant("stone", side * 15.4, 0.54, 25.2, 12.5, 0.28, 3.8);
  plant("water", side * 15.4, 0.69, 25.2, 12.03, 0.04, 3.35);
}

function addTree(x, z, scale, index) {
  const height = scale * 1.78;
  plant("bark", x, height / 2 + 0.21, z, 0.23 * scale, height, 0.24 * scale);
  plant("evergreen", x - 0.47 * scale, height + 0.7 * scale, z, 1.7 * scale, 2.1 * scale, 1.55 * scale, index);
  plant("olive", x + 0.55 * scale, height + 1.02 * scale, z + 0.13 * scale, 1.55 * scale, 2.2 * scale, 1.7 * scale, index / 2);
  plant("sage", x + 0.03 * scale, height + 1.62 * scale, z - 0.35 * scale, 1.35 * scale, 1.8 * scale, 1.35 * scale, index / 3);
}

for (let index = 0; index < 10; index++) {
  const z = -25 + index * 5.45;
  const scale = 0.74 + (index % 4) * 0.14;
  addTree(-37 + (index % 2) * 1.4, z, scale, index);
  addTree(37 - (index % 2) * 1.4, z + 0.6, scale + 0.04, index + 1);
}

for (let index = 0; index < 15; index++) {
  const x = -30.8 + index * 4.4;
  addTree(x, -26 + (index % 2) * 1.2, 0.8 + (index % 5) * 0.11, index);
  if (Math.abs(x) > 7) {
    addTree(x, 27.3 - (index % 2) * 0.8, 0.64 + (index % 4) * 0.1, index + 3);
  }
}

for (let index = 0; index < 44; index++) {
  const side = index % 2 === 0 ? -1 : 1;
  const x = side * (9 + (index % 11) * 1.85);
  const z = index < 22 ? 20.8 + (index % 3) * 0.63 : -21.5 - (index % 4) * 0.8;
  plant(index % 3 === 0 ? "evergreen" : "sage", x, 0.56, z, 0.9, 0.7, 0.8, index);
}

function InstanceBatch({ parts, finish }) {
  const mesh = useRef(null);
  const { color, roughness = 0.82, metalness = 0, shape, castShadow = true } = finish;

  useLayoutEffect(() => {
    const instances = mesh.current;
    const pose = new Object3D();

    parts.forEach(([x, y, z, width, height, depth, yaw], index) => {
      pose.position.set(x, y, z);
      pose.scale.set(width, height, depth);
      pose.rotation.y = yaw;
      pose.updateMatrix();
      instances.setMatrixAt(index, pose.matrix);
    });

    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
  }, [parts]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, parts.length]} castShadow={castShadow} receiveShadow>
      {shape === "foliage" && <dodecahedronGeometry args={[0.63, 0]} />}
      {shape === "trunk" && <cylinderGeometry args={[0.33, 0.49, 1, 6]} />}
      {!shape && <boxGeometry />}
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </instancedMesh>
  );
}

function FloorBand({ floor, selected }) {
  return (
    <mesh position={[floor.x, floor.y, floor.z]}>
      <boxGeometry args={[towerWidth + 0.78, storeyHeight - 0.11, towerDepth + 0.78]} />
      <meshBasicMaterial
        color={selected ? "#f5c871" : "#e7efec"}
        transparent
        opacity={selected ? 0.42 : 0.17}
        depthWrite={false}
      />
      <Edges color={selected ? "#ffe0a1" : "#e7efec"} />
    </mesh>
  );
}

const floorHitGeometry = new BoxGeometry(towerWidth + 0.46, storeyHeight, towerDepth + 0.46);
const floorHitMaterial = new MeshBasicMaterial({ visible: false });

export default function TwinTowers({ floor, onFloorSelect }) {
  const [hovered, setHovered] = useState(null);
  const selected = levels.find(({ tower, level }) => tower === floor.tower && level === floor.level);

  return (
    <group>
      {Object.entries(exteriorBatches).map(([finish, parts]) => (
        <InstanceBatch key={finish} parts={parts} finish={finishes[finish]} />
      ))}
      {levels.map((level) => {
        const name = level.tower + "-" + level.level;
        return (
          <mesh
            key={name}
            name={name}
            position={[level.x, level.y, level.z]}
            userData={{ tower: level.tower, level: level.level }}
            geometry={floorHitGeometry}
            material={floorHitMaterial}
            dispose={null}
            onPointerOver={(event) => {
              event.stopPropagation();
              if (event.pointerType !== "touch") setHovered(level);
            }}
            onPointerOut={() => setHovered((previous) => previous === level ? null : previous)}
            onClick={(event) => {
              event.stopPropagation();
              if (event.delta <= 5) onFloorSelect(level.tower, level.level);
            }}
          />
        );
      })}
      {hovered && hovered !== selected && <FloorBand floor={hovered} selected={false} />}
      {selected && <FloorBand floor={selected} selected />}
    </group>
  );
}
