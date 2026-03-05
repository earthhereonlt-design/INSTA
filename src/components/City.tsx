import React, { useState, useEffect, useRef } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Sky, Stars, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { Building } from "./Building";
import { Plane } from "./Plane";
import { CityBuilding } from "../types";

interface CityProps {
  buildings: CityBuilding[];
  onBuildingClick: (building: CityBuilding) => void;
  flightMode: boolean;
  focusedBuilding: CityBuilding | null;
}

const CityScene: React.FC<CityProps> = ({ buildings, onBuildingClick, flightMode, focusedBuilding }) => {
  const { camera } = useThree();
  const [planePos, setPlanePos] = useState<[number, number, number]>([0, 15, 0]);
  const [planeRot, setPlaneRot] = useState<[number, number, number]>([0, 0, 0]);
  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => (keys.current[e.code] = true);
    const handleKeyUp = (e: KeyboardEvent) => (keys.current[e.code] = false);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (flightMode) {
      const speed = 15 * delta;
      const rotSpeed = 2 * delta;
      let [x, y, z] = planePos;
      let [rx, ry, rz] = planeRot;

      if (keys.current["KeyW"]) {
        x -= Math.sin(ry) * speed;
        z -= Math.cos(ry) * speed;
      }
      if (keys.current["KeyS"]) {
        x += Math.sin(ry) * speed;
        z += Math.cos(ry) * speed;
      }
      if (keys.current["KeyA"]) ry += rotSpeed;
      if (keys.current["KeyD"]) ry -= rotSpeed;
      if (keys.current["Space"]) y += speed;
      if (keys.current["ShiftLeft"]) y -= speed;

      setPlanePos([x, y, z]);
      setPlaneRot([rx, ry, rz]);

      // Camera follow plane
      const camOffset = new THREE.Vector3(Math.sin(ry) * 10, 5, Math.cos(ry) * 10);
      camera.position.lerp(new THREE.Vector3(x + camOffset.x, y + camOffset.y, z + camOffset.z), 0.1);
      camera.lookAt(x, y, z);
    } else if (focusedBuilding) {
      const targetPos = new THREE.Vector3(focusedBuilding.gridX * 2 + 10, focusedBuilding.height + 5, focusedBuilding.gridZ * 2 + 10);
      if (camera.position.distanceTo(targetPos) > 0.1) {
        camera.position.lerp(targetPos, 0.05);
        camera.lookAt(focusedBuilding.gridX * 2, focusedBuilding.height / 2, focusedBuilding.gridZ * 2);
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[100, 100, 100]} intensity={0.5} />
      <fog attach="fog" args={["#0d0d0f", 0, 150]} />
      
      {/* Ground Grid & Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color="#050507" />
      </mesh>
      <gridHelper args={[400, 100, "#2a2a32", "#16161a"]} position={[0, 0, 0]} />
      
      {/* Buildings */}
      {buildings.map((b, i) => (
        <Building 
          key={`${b.username}-${i}`} 
          building={b} 
          onClick={onBuildingClick} 
          isFocused={focusedBuilding?.username === b.username}
        />
      ))}

      {/* Plane in Flight Mode */}
      {flightMode && <Plane position={planePos} rotation={planeRot} />}

      {!flightMode && <OrbitControls makeDefault />}
    </>
  );
};

export const City: React.FC<CityProps> = (props) => {
  return (
    <div className="w-full h-full bg-black">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[30, 30, 30]} fov={50} />
        <CityScene {...props} />
      </Canvas>
    </div>
  );
};
