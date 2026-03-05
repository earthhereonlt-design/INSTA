import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, Edges } from "@react-three/drei";
import * as THREE from "three";

interface PlaneProps {
  position: [number, number, number];
  rotation: [number, number, number];
}

export const Plane: React.FC<PlaneProps> = ({ position, rotation }) => {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Fuselage */}
      <Box args={[0.4, 0.2, 1]}>
        <meshStandardMaterial color="#ff0000" />
        <Edges color="black" />
      </Box>
      
      {/* Wings */}
      <Box args={[1.5, 0.05, 0.3]} position={[0, 0, 0.1]}>
        <meshStandardMaterial color="#ffffff" />
        <Edges color="black" />
      </Box>

      {/* Tail */}
      <Box args={[0.05, 0.3, 0.2]} position={[0, 0.15, -0.4]}>
        <meshStandardMaterial color="#ffffff" />
        <Edges color="black" />
      </Box>

      {/* Cockpit */}
      <Box args={[0.2, 0.1, 0.2]} position={[0, 0.15, 0.2]}>
        <meshStandardMaterial color="#00d1ff" transparent opacity={0.7} />
        <Edges color="black" />
      </Box>
      
      {/* Propeller (spinning) */}
      <Propeller />
    </group>
  );
};

const Propeller = () => {
  const propRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (propRef.current) {
      propRef.current.rotation.z += 0.5;
    }
  });

  return (
    <mesh ref={propRef} position={[0, 0, 0.55]}>
      <boxGeometry args={[0.6, 0.05, 0.02]} />
      <meshStandardMaterial color="#333" />
    </mesh>
  );
};
