import { useRef, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { CADInspectionMode } from './cadTypes';

interface MeshPartProps {
    name: string;
    geometry: THREE.BufferGeometry;
    position?: [number, number, number];
    rotation?: [number, number, number];
    color: string;
    metalness?: number;
    roughness?: number;
    isWireframe: boolean;
    isXRay: boolean;
    showEdges: boolean;
    isSelected: boolean;
    visible?: boolean;
    clippingPlanes?: THREE.Plane[];
    inspectionMode: CADInspectionMode;
    onSelect: (obj: THREE.Object3D) => void;
    onMeasureClick: (point: THREE.Vector3) => void;
}

function CADMeshPart({
    name,
    geometry,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    color,
    metalness = 0.8,
    roughness = 0.2,
    isWireframe,
    isXRay,
    showEdges,
    isSelected,
    visible = true,
    clippingPlanes,
    inspectionMode,
    onSelect,
    onMeasureClick,
}: MeshPartProps) {
    const meshRef = useRef<THREE.Mesh>(null);

    // Derive edges geometry from actual loaded geometry
    const edgesGeometry = useMemo(() => {
        if (!showEdges || !geometry) return null;
        try {
            return new THREE.EdgesGeometry(geometry, 24);
        } catch {
            return null;
        }
    }, [geometry, showEdges]);

    const handleClick = (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (inspectionMode === 'measure') {
            onMeasureClick(e.point);
        } else if (inspectionMode === 'select') {
            if (meshRef.current) {
                onSelect(meshRef.current);
            }
        }
    };

    return (
        <group position={position} rotation={rotation} visible={visible}>
            <mesh
                ref={meshRef}
                name={name}
                geometry={geometry}
                castShadow
                receiveShadow
                onClick={handleClick}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = inspectionMode === 'measure' ? 'crosshair' : 'pointer';
                }}
                onPointerOut={() => {
                    document.body.style.cursor = 'auto';
                }}
            >
                <meshStandardMaterial
                    color={isSelected ? '#38bdf8' : color}
                    metalness={metalness}
                    roughness={roughness}
                    wireframe={isWireframe}
                    transparent={isXRay}
                    opacity={isXRay ? (isSelected ? 0.85 : 0.35) : 1.0}
                    emissive={isSelected ? '#1d4ed8' : '#000000'}
                    emissiveIntensity={isSelected ? 0.45 : 0.0}
                    clippingPlanes={clippingPlanes && clippingPlanes.length > 0 ? clippingPlanes : undefined}
                    clipShadows={true}
                    side={clippingPlanes && clippingPlanes.length > 0 ? THREE.DoubleSide : THREE.FrontSide}
                />
            </mesh>

            {/* Geometric Edges Visualization derived from actual geometry */}
            {showEdges && edgesGeometry && (
                <lineSegments geometry={edgesGeometry}>
                    <lineBasicMaterial
                        color={isSelected ? '#7dd3fc' : '#94a3b8'}
                        linewidth={1}
                        transparent
                        opacity={isXRay ? 0.6 : 0.8}
                        clippingPlanes={clippingPlanes && clippingPlanes.length > 0 ? clippingPlanes : undefined}
                    />
                </lineSegments>
            )}
        </group>
    );
}

export interface CADModelMeshProps {
    meshType: string;
    isWireframe: boolean;
    isXRay: boolean;
    showEdges: boolean;
    selectedId: string | null;
    hiddenMeshIds: Set<string>;
    clippingPlanes?: THREE.Plane[];
    inspectionMode: CADInspectionMode;
    onSelectComponent: (obj: THREE.Object3D) => void;
    onMeasureClick: (point: THREE.Vector3) => void;
}

export function CADModelMeshes({
    meshType,
    isWireframe,
    isXRay,
    showEdges,
    selectedId,
    hiddenMeshIds,
    clippingPlanes,
    inspectionMode,
    onSelectComponent,
    onMeasureClick,
}: CADModelMeshProps) {
    // 1. GEAR ASSEMBLY
    if (meshType === 'gear') {
        const hubGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.7, 32);
        const rimGeom = new THREE.CylinderGeometry(1.6, 1.6, 0.5, 24);
        const pinGeom = new THREE.BoxGeometry(0.18, 0.72, 0.18);
        const flangeGeom = new THREE.TorusGeometry(0.85, 0.12, 16, 32);

        return (
            <group name="Sun Gear Assembly">
                <CADMeshPart
                    name="Hub Core & Bore"
                    geometry={hubGeom}
                    position={[0, 0, 0]}
                    color="#0284c7"
                    metalness={0.9}
                    roughness={0.18}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Hub Core & Bore'}
                    visible={!hiddenMeshIds.has('Hub Core & Bore')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Gear Rim & Teeth"
                    geometry={rimGeom}
                    position={[0, 0, 0]}
                    color="#38bdf8"
                    metalness={0.85}
                    roughness={0.22}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Gear Rim & Teeth'}
                    visible={!hiddenMeshIds.has('Gear Rim & Teeth')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Drive Keyway Pin"
                    geometry={pinGeom}
                    position={[0.42, 0, 0]}
                    color="#e2e8f0"
                    metalness={0.95}
                    roughness={0.12}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Drive Keyway Pin'}
                    visible={!hiddenMeshIds.has('Drive Keyway Pin')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Flange Retainer Ring"
                    geometry={flangeGeom}
                    position={[0, 0.28, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    color="#60a5fa"
                    metalness={0.8}
                    roughness={0.25}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Flange Retainer Ring'}
                    visible={!hiddenMeshIds.has('Flange Retainer Ring')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
            </group>
        );
    }

    // 2. BRACKET / SPAR ASSEMBLY
    if (meshType === 'bracket') {
        const baseGeom = new THREE.BoxGeometry(2.4, 0.25, 1.4);
        const webGeom = new THREE.BoxGeometry(0.22, 1.3, 1.3);
        const lugGeom = new THREE.CylinderGeometry(0.35, 0.35, 0.45, 24);
        const gussetGeom = new THREE.BoxGeometry(0.8, 0.15, 0.5);

        return (
            <group name="Spar Bracket Assembly">
                <CADMeshPart
                    name="Base Mounting Flange"
                    geometry={baseGeom}
                    position={[0, -0.6, 0]}
                    color="#3b82f6"
                    metalness={0.78}
                    roughness={0.25}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Base Mounting Flange'}
                    visible={!hiddenMeshIds.has('Base Mounting Flange')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Web Stiffener Plate"
                    geometry={webGeom}
                    position={[0, 0.1, 0]}
                    color="#60a5fa"
                    metalness={0.82}
                    roughness={0.2}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Web Stiffener Plate'}
                    visible={!hiddenMeshIds.has('Web Stiffener Plate')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Upper Fastener Lug"
                    geometry={lugGeom}
                    position={[0, 0.85, 0]}
                    rotation={[0, 0, Math.PI / 2]}
                    color="#93c5fd"
                    metalness={0.9}
                    roughness={0.15}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Upper Fastener Lug'}
                    visible={!hiddenMeshIds.has('Upper Fastener Lug')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Cross Gusset Stiffener"
                    geometry={gussetGeom}
                    position={[0.55, -0.2, 0.3]}
                    rotation={[0, 0, Math.PI / 4]}
                    color="#2563eb"
                    metalness={0.8}
                    roughness={0.22}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Cross Gusset Stiffener'}
                    visible={!hiddenMeshIds.has('Cross Gusset Stiffener')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
            </group>
        );
    }

    // 3. CYLINDER / HYDRAULIC ACTUATOR ASSEMBLY
    if (meshType === 'cylinder') {
        const barrelGeom = new THREE.CylinderGeometry(0.85, 0.85, 1.8, 32);
        const rodGeom = new THREE.CylinderGeometry(0.42, 0.42, 1.5, 32);
        const capGeom = new THREE.CylinderGeometry(0.95, 0.95, 0.35, 32);
        const clevisGeom = new THREE.BoxGeometry(0.6, 0.5, 0.5);

        return (
            <group name="Hydraulic Actuator Assembly">
                <CADMeshPart
                    name="Cylinder Barrel"
                    geometry={barrelGeom}
                    position={[0, -0.2, 0]}
                    color="#0284c7"
                    metalness={0.85}
                    roughness={0.18}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Cylinder Barrel'}
                    visible={!hiddenMeshIds.has('Cylinder Barrel')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Piston Rod"
                    geometry={rodGeom}
                    position={[0, 0.9, 0]}
                    color="#e2e8f0"
                    metalness={0.96}
                    roughness={0.08}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Piston Rod'}
                    visible={!hiddenMeshIds.has('Piston Rod')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="End Cap Gland"
                    geometry={capGeom}
                    position={[0, 0.65, 0]}
                    color="#0369a1"
                    metalness={0.88}
                    roughness={0.22}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'End Cap Gland'}
                    visible={!hiddenMeshIds.has('End Cap Gland')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Rear Clevis Eye"
                    geometry={clevisGeom}
                    position={[0, -1.25, 0]}
                    color="#0284c7"
                    metalness={0.8}
                    roughness={0.28}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Rear Clevis Eye'}
                    visible={!hiddenMeshIds.has('Rear Clevis Eye')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
            </group>
        );
    }

    // 4. TURBINE / AEROFOIL ASSEMBLY
    if (meshType === 'turbine') {
        const bladeGeom = new THREE.TorusKnotGeometry(0.85, 0.28, 128, 32, 2, 3);
        const rootGeom = new THREE.BoxGeometry(1.2, 0.5, 0.9);
        const shelfGeom = new THREE.CylinderGeometry(0.9, 0.9, 0.2, 32);
        const coreGeom = new THREE.CylinderGeometry(0.18, 0.18, 1.6, 16);

        return (
            <group name="Aerofoil Sector Assembly">
                <CADMeshPart
                    name="Aerofoil Blade Profile"
                    geometry={bladeGeom}
                    position={[0, 0.45, 0]}
                    color="#6366f1"
                    metalness={0.9}
                    roughness={0.16}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Aerofoil Blade Profile'}
                    visible={!hiddenMeshIds.has('Aerofoil Blade Profile')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Fir-Tree Root Base"
                    geometry={rootGeom}
                    position={[0, -0.9, 0]}
                    color="#4f46e5"
                    metalness={0.85}
                    roughness={0.22}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Fir-Tree Root Base'}
                    visible={!hiddenMeshIds.has('Fir-Tree Root Base')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Platform Transition Shelf"
                    geometry={shelfGeom}
                    position={[0, -0.55, 0]}
                    color="#818cf8"
                    metalness={0.8}
                    roughness={0.2}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Platform Transition Shelf'}
                    visible={!hiddenMeshIds.has('Platform Transition Shelf')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
                <CADMeshPart
                    name="Internal Cooling Core"
                    geometry={coreGeom}
                    position={[0, 0, 0]}
                    color="#38bdf8"
                    metalness={0.7}
                    roughness={0.3}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    isSelected={selectedId === 'Internal Cooling Core'}
                    visible={!hiddenMeshIds.has('Internal Cooling Core')}
                    clippingPlanes={clippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelect={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
            </group>
        );
    }

    // Default / Generic Model
    const shellGeom = new THREE.TorusKnotGeometry(0.9, 0.3, 128, 32);
    const datumGeom = new THREE.RingGeometry(0.9, 1.2, 32);

    return (
        <group name="Parametric Model Assembly">
            <CADMeshPart
                name="Primary Parametric Shell"
                geometry={shellGeom}
                position={[0, 0, 0]}
                color="#3b82f6"
                metalness={0.9}
                roughness={0.15}
                isWireframe={isWireframe}
                isXRay={isXRay}
                showEdges={showEdges}
                isSelected={selectedId === 'Primary Parametric Shell'}
                visible={!hiddenMeshIds.has('Primary Parametric Shell')}
                clippingPlanes={clippingPlanes}
                inspectionMode={inspectionMode}
                onSelect={onSelectComponent}
                onMeasureClick={onMeasureClick}
            />
            <CADMeshPart
                name="Internal Reference Core"
                geometry={datumGeom}
                position={[0, -0.8, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                color="#0284c7"
                metalness={0.7}
                roughness={0.3}
                isWireframe={isWireframe}
                isXRay={isXRay}
                showEdges={showEdges}
                isSelected={selectedId === 'Internal Reference Core'}
                visible={!hiddenMeshIds.has('Internal Reference Core')}
                clippingPlanes={clippingPlanes}
                inspectionMode={inspectionMode}
                onSelect={onSelectComponent}
                onMeasureClick={onMeasureClick}
            />
        </group>
    );
}
