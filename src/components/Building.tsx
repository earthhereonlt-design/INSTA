import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, Text, Edges } from "@react-three/drei";
import * as THREE from "three";
import { CityBuilding } from "../types";

interface BuildingProps {
  building: CityBuilding;
  onClick: (building: CityBuilding) => void;
  isFocused?: boolean;
}

export const Building: React.FC<BuildingProps> = ({ building, onClick, isFocused }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Calculate dimensions based on type and height
  const width = 1;
  const depth = 1;
  const height = building.height;

  // Post count determines floors (visual segments)
  const floors = Math.min(Math.max(Math.floor(building.posts / 100), 1), 20);
  
  // Following count determines "decorations" (balconies/lights)
  const decorationCount = Math.min(Math.floor(building.following / 50), 10);

  return (
    <group position={[building.gridX * 2, height / 2, building.gridZ * 2]}>
      <Box
        args={[width, height, depth]}
        onClick={(e) => {
          e.stopPropagation();
          onClick(building);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "auto")}
      >
        <meshStandardMaterial
          color={building.color}
          emissive={isFocused ? building.color : "#000000"}
          emissiveIntensity={isFocused ? 0.5 : 0}
        />
        <Edges color="black" threshold={15} />
      </Box>

      {/* Windows/Floors visualization */}
      {Array.from({ length: floors }).map((_, i) => (
        <group key={i} position={[0, -height / 2 + (i + 0.5) * (height / floors), 0]}>
          <Box args={[width + 0.05, 0.05, depth + 0.05]}>
            <meshStandardMaterial color="#111" />
          </Box>
        </group>
      ))}

      {/* Label */}
      <Text
        position={[0, height / 2 + 0.5, 0]}
        fontSize={0.3}
        color="#f5f5f0"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/silkscreen/v1/m8JXjfSByF-pXW9OInXv6f6S_Yw.woff"
      >
        {building.username}
      </Text>
    </group>
  );
};
