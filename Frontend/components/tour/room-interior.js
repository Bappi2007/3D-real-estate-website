const wall = "#ded3c1";
const ceiling = "#e9e3d4";
const trim = "#c9bcaa";
const oak = "#9b7a58";
const walnut = "#79604a";
const brass = "#aa8855";
const linen = "#d9c9af";

function Box({ position, size, color, shadow = false, rotation, soft = false, unlit = false }) {
  return (
    <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow={!unlit}>
      {soft ? <roundedBoxGeometry args={[...size, 2, 0.075]} /> : <boxGeometry args={size} />}
      {unlit ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.73} />}
    </mesh>
  );
}

function Cylinder({ position, top, bottom, length, color, shadow = false }) {
  return (
    <mesh position={position} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[top, bottom, length, 16]} />
      <meshStandardMaterial color={color} roughness={0.65} />
    </mesh>
  );
}

function Globe({ position, scale, color, rotation, unlit = false }) {
  return (
    <mesh position={position} scale={scale} rotation={rotation}>
      <sphereGeometry args={[1, 12, 8]} />
      {unlit ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.76} />}
    </mesh>
  );
}

function TimberFloor({ width, depth }) {
  const shades = ["#967350", "#a4815a", "#a7835c", "#987451", "#ab875e"];
  const count = Math.ceil(width / 0.32);
  const span = width / count;

  return (
    <>
      <Box position={[0, -0.08, 0]} size={[width, 0.13, depth]} color="#654d39" />
      {Array.from({ length: count }, (_, index) => {
        const x = (index + 0.5) * span - width / 2;
        const seam = depth * (0.23 + ((index * 7) % 11) * 0.056);
        return (
          <group key={index}>
            <Box position={[x, -0.018, (seam - depth) / 2]} size={[span - 0.008, 0.035, seam - 0.008]} color={shades[index % shades.length]} />
            <Box position={[x, -0.018, seam / 2]} size={[span - 0.008, 0.035, depth - seam - 0.008]} color={shades[(index + 2) % shades.length]} />
          </group>
        );
      })}
    </>
  );
}

function WindowView({ width, depth, living }) {
  const z = -depth / 2;
  const opening = width * (living ? 0.77 : 0.47);
  const centre = living ? 0 : width * 0.2;
  const bottom = living ? 0.19 : 0.68;
  const top = 2.71;
  const left = centre - opening / 2;
  const right = centre + opening / 2;

  return (
    <>
      <Box position={[0, 4, z - 13]} size={[44, 24, 0.2]} color="#afc5c1" unlit />
      <Box position={[0, -0.46, z - 4]} size={[22, 0.18, 8]} color="#79816e" unlit />
      {Array.from({ length: 11 }, (_, index) => {
        const buildingHeight = 0.75 + ((index * 17) % 9) * 0.27;
        const x = (index - 5) * 1.7;
        return (
          <group key={index} position={[x, -0.7, z - 6.5 - (index % 3) * 1.15]}>
            <Box position={[0, buildingHeight / 2, 0]} size={[1.06, buildingHeight, 0.8]} color={index % 2 ? "#80918b" : "#95a49b"} unlit />
            {[0.22, 0.46, 0.71].map((offset) => (
              <Box key={offset} position={[0, buildingHeight * offset, 0.405]} size={[0.77, 0.032, 0.012]} color="#bdc5b5" unlit />
            ))}
          </group>
        );
      })}
      <Box position={[(left - width / 2) / 2, 1.5, z]} size={[left + width / 2 + 0.06, 3, 0.14]} color={wall} />
      <Box position={[(right + width / 2) / 2, 1.5, z]} size={[width / 2 - right + 0.06, 3, 0.14]} color={wall} />
      <Box position={[centre, bottom / 2, z]} size={[opening, bottom, 0.14]} color={wall} />
      <Box position={[centre, (top + 3) / 2, z]} size={[opening, 3 - top, 0.14]} color={wall} />
      <Box position={[centre, bottom, z + 0.03]} size={[opening + 0.08, 0.072, 0.18]} color={trim} />
      <Box position={[centre, top, z]} size={[opening, 0.055, 0.1]} color={walnut} />
      {[0, 0.33, 0.66, 1].map((fraction) => (
        <Box key={fraction} position={[left + opening * fraction, (bottom + top) / 2, z]} size={[0.051, top - bottom, 0.1]} color={walnut} />
      ))}
      <Box position={[centre, bottom + (top - bottom) * 0.46, z - 0.12]} size={[opening, 0.055, 0.07]} color={brass} />
      {[-1, 1].flatMap((side) => Array.from({ length: 5 }, (_, index) => {
        const x = (side === -1 ? left : right) + side * (index - 1.2) * 0.066;
        return <Box key={side + "-" + index} position={[x, 1.42, z + 0.21]} size={[0.086, 2.69, 0.16]} color={index % 2 ? "#c7bca6" : "#b9ac96"} soft />;
      }))}
    </>
  );
}

function Art({ position, rotation, palette }) {
  return (
    <group position={position} rotation={rotation}>
      <Box position={[0, 0, 0]} size={[0.9, 0.72, 0.055]} color={walnut} />
      <Box position={[0, 0, 0.033]} size={[0.83, 0.65, 0.025]} color="#d7c4a4" />
      {palette.map((color, index) => (
        <Box key={color} position={[(index - 1) * 0.19, index % 2 ? 0.10 : -0.05, 0.052 + index * 0.003]} size={[0.34, 0.31, 0.015]} color={color} rotation={[0, 0, (index - 1) * 0.3]} />
      ))}
    </group>
  );
}

function Plant({ position }) {
  return (
    <group position={position}>
      <Cylinder position={[0, 0.18, 0]} top={0.19} bottom={0.15} length={0.36} color="#948574" shadow />
      <Cylinder position={[0, 0.44, 0]} top={0.023} bottom={0.028} length={0.46} color={walnut} />
      {Array.from({ length: 7 }, (_, index) => {
        const angle = index * 2.4;
        return <Globe key={index} position={[Math.cos(angle) * 0.19, 0.46 + index * 0.068, Math.sin(angle) * 0.19]} scale={[0.16, 0.058, 0.24]} rotation={[0.48, angle, 0.24]} color={index % 2 ? "#597057" : "#687d59"} />;
      })}
    </group>
  );
}

function RoomFrame({ width, depth, living }) {
  const edge = width / 2;
  const back = depth / 2;

  return (
    <>
      <TimberFloor width={width} depth={depth} />
      <Box position={[0, 3.05, 0]} size={[width + 0.14, 0.12, depth + 0.14]} color={ceiling} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box position={[side * edge, 1.5, 0]} size={[0.14, 3, depth]} color={wall} />
          <Box position={[side * (edge - 0.09), 0.07, 0]} size={[0.069, 0.14, depth - 0.12]} color={trim} />
          <Box position={[side * (edge - 0.11), 2.91, 0]} size={[0.12, 0.11, depth]} color={ceiling} />
        </group>
      ))}
      <WindowView width={width} depth={depth} living={living} />
      <Box position={[0, 1.5, back]} size={[width + 0.14, 3, 0.14]} color={wall} />
      <Box position={[0, 0.07, back - 0.09]} size={[width - 0.08, 0.14, 0.069]} color={trim} />
      <Box position={[0.66, 1.11, back - 0.08]} size={[1.01, 2.22, 0.13]} color={trim} />
      <Box position={[0.66, 1.08, back - 0.16]} size={[0.86, 2.15, 0.09]} color={oak} />
      <Box position={[0.35, 1, back - 0.23]} size={[0.13, 0.031, 0.04]} color={brass} />
      <Art position={[-0.99, 1.65, back - 0.085]} rotation={[0, Math.PI, 0]} palette={["#758575", "#a6a48a", "#aa7856"]} />
    </>
  );
}

function Sofa({ position }) {
  const slate = "#56675e";
  return (
    <group position={position}>
      <Box position={[0, 0.27, 0]} size={[2.62, 0.32, 0.89]} color={slate} soft shadow />
      <Box position={[0, 0.57, -0.35]} size={[2.58, 0.58, 0.21]} color={slate} soft shadow />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box position={[side * 1.22, 0.48, 0.01]} size={[0.24, 0.49, 0.88]} color={slate} soft shadow />
          <Box position={[side * 0.55, 0.45, 0.05]} size={[0.99, 0.17, 0.67]} color="#6f7b69" soft shadow />
          <Box position={[side * 0.62, 0.67, -0.18]} size={[0.62, 0.43, 0.18]} color={side === 1 ? "#9b8465" : linen} rotation={[-0.25, 0, side * 0.13]} soft />
        </group>
      ))}
    </group>
  );
}

function Kitchen({ width, depth, side }) {
  const x = width / 2 - 0.43;
  const run = depth * 0.72;
  const island = x - 1.73;
  const islandZ = -1.13;
  const quartz = "#d1c2a8";

  return (
    <>
      <Box position={[side * x, 0.48, -0.48]} size={[0.71, 0.93, run]} color={walnut} shadow />
      <Box position={[side * x, 0.98, -0.48]} size={[0.77, 0.075, run + 0.09]} color={quartz} shadow />
      <Box position={[side * (x + 0.31), 1.32, -0.48]} size={[0.05, 0.58, run]} color="#bab2a0" />
      <Box position={[side * (x + 0.14), 1.95, -0.48]} size={[0.43, 0.59, run]} color="#a38665" shadow />
      {[0, 1, 2, 3].map((index) => {
        const z = -0.48 + (index - 1.5) * run / 4;
        return (
          <group key={index}>
            <Box position={[side * (x - 0.366), 0.48, z]} size={[0.035, 0.67, run / 4 - 0.025]} color={index % 2 ? "#80634c" : walnut} />
            <Box position={[side * (x - 0.392), 0.71, z]} size={[0.031, 0.025, 0.19]} color={brass} />
            <Box position={[side * (x - 0.09), 1.97, z]} size={[0.027, 0.49, run / 4 - 0.024]} color="#a78c6f" />
          </group>
        );
      })}
      <Box position={[side * x, 1.02, -1.26]} size={[0.51, 0.025, 0.56]} color="#4a514e" />
      <Box position={[side * (x + 0.22), 1.14, -1.26]} size={[0.034, 0.23, 0.04]} color={brass} />
      <Box position={[side * (x + 0.15), 1.23, -1.26]} size={[0.19, 0.04, 0.037]} color={brass} />
      <Box position={[side * x, 1.022, 0.42]} size={[0.53, 0.023, 0.61]} color="#3f4542" />
      <Box position={[side * island, 0.47, islandZ]} size={[0.76, 0.92, 1.56]} color="#777763" shadow />
      <Box position={[side * island, 0.97, islandZ]} size={[0.94, 0.078, 1.72]} color={quartz} shadow />
      {[islandZ - 0.4, islandZ + 0.44].map((z) => (
        <group key={z}>
          <Cylinder position={[side * (island - 0.68), 0.35, z]} top={0.032} bottom={0.065} length={0.69} color={walnut} shadow />
          <Cylinder position={[side * (island - 0.68), 0.69, z]} top={0.186} bottom={0.176} length={0.08} color={linen} shadow />
          <Cylinder position={[side * island, 2.78, z]} top={0.012} bottom={0.012} length={0.40} color={brass} />
          <Cylinder position={[side * island, 2.5, z]} top={0.076} bottom={0.19} length={0.19} color={brass} shadow />
        </group>
      ))}
    </>
  );
}

function LivingRoom({ width, depth, side }) {
  const edge = width / 2;
  const sofaX = -side * width * 0.16;
  const sofaZ = -depth / 2 + 0.58;
  const tableZ = sofaZ + 1.29;

  return (
    <>
      <Sofa position={[sofaX, 0, sofaZ]} />
      <Box position={[sofaX, 0.014, tableZ - 0.1]} size={[3.1, 0.025, 2.13]} color="#c2b69a" />
      {[-0.91, -0.75, 0.52, 0.68].map((offset) => (
        <Box key={offset} position={[sofaX, 0.029, tableZ + offset]} size={[3.08, 0.004, 0.035]} color="#9e9177" />
      ))}
      <Cylinder position={[sofaX, 0.36, tableZ]} top={0.45} bottom={0.43} length={0.055} color={walnut} shadow />
      <Cylinder position={[sofaX, 0.17, tableZ]} top={0.11} bottom={0.19} length={0.34} color="#856d51" shadow />
      <Box position={[sofaX + 0.1, 0.406, tableZ - 0.06]} size={[0.23, 0.042, 0.15]} color="#d2b483" rotation={[0, 0.34, 0]} />
      <Plant position={[-side * (edge - 0.44), 0, -depth / 2 + 0.51]} />
      <Art position={[-side * (edge - 0.086), 1.72, -0.46]} rotation={[0, side * Math.PI / 2, 0]} palette={["#586959", "#ba986a", "#c3b19b"]} />
      <Kitchen width={width} depth={depth} side={side} />
    </>
  );
}

function Bedroom({ width, depth }) {
  const x = -width * 0.19;
  const z = -depth / 2 + 1.19;

  return (
    <>
      <Box position={[x, 1.05, -depth / 2 + 0.09]} size={[1.69, 2.1, 0.055]} color="#987d65" />
      {Array.from({ length: 10 }, (_, index) => (
        <Box key={index} position={[x + (index - 4.5) * 0.168, 1.05, -depth / 2 + 0.125]} size={[0.111, 2.1, 0.035]} color="#ad8c6e" />
      ))}
      <Box position={[x, 0.013, z + 0.34]} size={[2.19, 0.026, 2.49]} color="#c1b29b" />
      <Box position={[x, 0.28, z]} size={[1.52, 0.36, 2.08]} color={walnut} soft shadow />
      <Box position={[x, 0.75, z - 0.99]} size={[1.68, 1.25, 0.15]} color="#a88c77" soft shadow />
      <Box position={[x, 0.54, z + 0.04]} size={[1.46, 0.21, 1.96]} color="#dfd5bf" soft shadow />
      <Box position={[x, 0.67, z + 0.32]} size={[1.49, 0.11, 1.23]} color="#cabc9f" soft shadow />
      <Box position={[x, 0.737, z + 0.71]} size={[1.51, 0.055, 0.46]} color="#7c7963" soft />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box position={[x + side * 0.36, 0.68, z - 0.59]} size={[0.61, 0.16, 0.35]} color="#e4d9c4" rotation={[0.17, 0, side * 0.06]} soft />
          <Box position={[x + side * 1.02, 0.31, z - 0.72]} size={[0.37, 0.56, 0.43]} color={walnut} soft shadow />
          <Box position={[x + side * 1.02, 0.43, z - 0.49]} size={[0.20, 0.028, 0.026]} color={brass} />
          <Cylinder position={[x + side * 1.02, 0.73, z - 0.72]} top={0.027} bottom={0.07} length={0.27} color={brass} />
          <Globe position={[x + side * 1.02, 0.9, z - 0.72]} scale={[0.135, 0.13, 0.135]} color="#ecd1a0" unlit />
        </group>
      ))}
      <Box position={[width / 2 - 0.30, 1.31, 0.98]} size={[0.57, 2.61, 1.63]} color={oak} shadow />
      {[0.58, 1.38].map((z) => (
        <group key={z}>
          <Box position={[width / 2 - 0.605, 1.32, z]} size={[0.053, 2.5, 0.763]} color={walnut} />
          <Box position={[width / 2 - 0.65, 1.13, z]} size={[0.037, 0.21, 0.037]} color={brass} />
        </group>
      ))}
      <Plant position={[width / 2 - 0.43, 0, -depth / 2 + 0.62]} />
      <Art position={[-width / 2 + 0.083, 1.74, 0.38]} rotation={[0, Math.PI / 2, 0]} palette={["#8a8066", "#a58069", "#756860"]} />
    </>
  );
}

export default function RoomInterior({ room }) {
  const { width, depth, id, kitchenSide } = room;
  const living = id === "living";

  return (
    <>
      <hemisphereLight args={["#fff1db", "#ac9d88", 1.75]} />
      <directionalLight
        position={[1.3, 3.2, -depth / 2 - 0.55]}
        color="#fff0da"
        intensity={2.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.1}
        shadow-camera-far={17}
        shadow-normalBias={0.024}
        shadow-autoUpdate={false}
        shadow-needsUpdate
      />
      <RoomFrame width={width} depth={depth} living={living} />
      {living ? <LivingRoom width={width} depth={depth} side={kitchenSide} /> : <Bedroom width={width} depth={depth} />}
    </>
  );
}
