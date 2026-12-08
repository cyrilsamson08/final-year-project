import React, { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';
import { CADModelMeshes } from './CADModelMeshes';
import type {
    CADComponentInfo,
    CADSceneSummary,
    CADViewPreset,
    CADInspectionMode,
    CADMeasurementData,
    CADMeasurementItem,
    CADSectionConfig,
    CADAnnotationSettings,
} from './cadTypes';

export interface CADViewer3DHandle {
    fitCamera: () => void;
    setViewPreset: (preset: CADViewPreset) => void;
    focusObject: (name: string) => void;
}

interface SceneContentProps {
    meshType: string;
    isWireframe: boolean;
    isXRay: boolean;
    showEdges: boolean;
    autoRotate: boolean;
    showGrid: boolean;
    selectedId: string | null;
    selectedComponentInfo: CADComponentInfo | null;
    hiddenMeshIds: Set<string>;
    inspectionMode: CADInspectionMode;
    measurementData: CADMeasurementData;
    sectionConfig: CADSectionConfig;
    annotationSettings: CADAnnotationSettings;
    onSelectComponent: (obj: THREE.Object3D) => void;
    onMeasureClick: (point: THREE.Vector3) => void;
    onSceneExtracted: (components: CADComponentInfo[], summary: CADSceneSummary) => void;
    forwardedRef?: React.Ref<CADViewer3DHandle>;
}

// 1. Multi-Measurement 3D Visualizer Component
function MultiMeasurementVisualizer({
    data,
    showLabels,
}: {
    data: CADMeasurementData;
    showLabels: boolean;
}) {
    const { activePointA, measurements } = data;

    return (
        <group>
            {/* Active / In-Progress Point A marker */}
            {activePointA && (
                <mesh position={[activePointA.x, activePointA.y, activePointA.z]}>
                    <sphereGeometry args={[0.045, 16, 16]} />
                    <meshBasicMaterial color="#38bdf8" depthTest={false} transparent opacity={0.9} />
                    <Html distanceFactor={8} position={[0, 0.08, 0]} center>
                        <div className="px-1.5 py-0.5 rounded bg-blue-950/90 text-cyan-300 border border-cyan-500/80 font-mono text-[10px] whitespace-nowrap shadow-md pointer-events-none select-none">
                            Point A (Click 2nd point)
                        </div>
                    </Html>
                </mesh>
            )}

            {/* Saved Measurements */}
            {measurements.map((item: CADMeasurementItem) => {
                if (!item.visible) return null;
                const { pointA, pointB, distance, label, unit } = item;

                const lineGeom = new THREE.BufferGeometry().setFromPoints([
                    new THREE.Vector3(pointA.x, pointA.y, pointA.z),
                    new THREE.Vector3(pointB.x, pointB.y, pointB.z),
                ]);
                const lineMat = new THREE.LineBasicMaterial({
                    color: '#38bdf8',
                    linewidth: 2,
                    depthTest: false,
                    transparent: true,
                    opacity: 0.95,
                });
                const lineObj = new THREE.Line(lineGeom, lineMat);

                const midpoint = new THREE.Vector3(
                    (pointA.x + pointB.x) / 2,
                    (pointA.y + pointB.y) / 2,
                    (pointA.z + pointB.z) / 2
                );

                return (
                    <group key={item.id}>
                        {/* Point A Marker */}
                        <mesh position={[pointA.x, pointA.y, pointA.z]}>
                            <sphereGeometry args={[0.04, 16, 16]} />
                            <meshBasicMaterial color="#38bdf8" depthTest={false} transparent opacity={0.9} />
                        </mesh>

                        {/* Point B Marker */}
                        <mesh position={[pointB.x, pointB.y, pointB.z]}>
                            <sphereGeometry args={[0.04, 16, 16]} />
                            <meshBasicMaterial color="#f43f5e" depthTest={false} transparent opacity={0.9} />
                        </mesh>

                        {/* Dimension Line */}
                        <primitive object={lineObj} />

                        {/* Distance Label Badge */}
                        {showLabels && (
                            <Html position={[midpoint.x, midpoint.y + 0.08, midpoint.z]} center distanceFactor={8}>
                                <div className="px-2 py-0.5 rounded bg-[#0F1726]/95 backdrop-blur-md text-cyan-300 border border-cyan-400 font-mono text-[11px] font-bold shadow-xl pointer-events-none select-none flex items-center gap-1.5 whitespace-nowrap">
                                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                                    <span>{label}: {distance.toFixed(2)} {unit}</span>
                                </div>
                            </Html>
                        )}
                    </group>
                );
            })}
        </group>
    );
}

// 2. Selected Component 3D Label
function SelectedComponentLabel({
    component,
    visible,
}: {
    component: CADComponentInfo | null;
    visible: boolean;
}) {
    if (!component || !visible) return null;

    const { worldPosition, name, triangleCount, vertexCount, boundingBox } = component;
    const topY = boundingBox.max[1] + 0.15;

    return (
        <Html position={[worldPosition.x, topY, worldPosition.z]} center distanceFactor={9}>
            <div className="px-2.5 py-1.5 rounded-md bg-[#0b1120]/95 backdrop-blur-md text-slate-200 border border-cyan-500/80 font-mono text-[11px] shadow-2xl pointer-events-none select-none min-w-[140px]">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5 border-b border-slate-700/60 pb-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span className="truncate">{name}</span>
                </div>
                <div className="text-[10px] text-slate-400 pt-1 flex justify-between">
                    <span>Mesh Part</span>
                    <span className="text-slate-200">{triangleCount} Δ • {vertexCount}v</span>
                </div>
            </div>
        </Html>
    );
}

// 3. Section Plane Subtle 3D Helper
function SectionPlaneHelper({
    sectionConfig,
    modelBounds,
    visible,
}: {
    sectionConfig: CADSectionConfig;
    modelBounds: THREE.Box3 | null;
    visible: boolean;
}) {
    if (!sectionConfig.enabled || !visible || !modelBounds || modelBounds.isEmpty()) {
        return null;
    }

    const { axis, offset, inverted } = sectionConfig;
    const min = modelBounds.min;
    const max = modelBounds.max;
    const size = new THREE.Vector3();
    modelBounds.getSize(size);
    const center = new THREE.Vector3();
    modelBounds.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) * 1.5;

    let planePos: [number, number, number] = [0, 0, 0];
    let planeRot: [number, number, number] = [0, 0, 0];

    if (axis === 'x') {
        const posX = min.x + offset * (max.x - min.x);
        planePos = [posX, center.y, center.z];
        planeRot = [0, Math.PI / 2, 0];
    } else if (axis === 'y') {
        const posY = min.y + offset * (max.y - min.y);
        planePos = [center.x, posY, center.z];
        planeRot = [Math.PI / 2, 0, 0];
    } else {
        const posZ = min.z + offset * (max.z - min.z);
        planePos = [center.x, center.y, posZ];
        planeRot = [0, 0, 0];
    }

    return (
        <group position={planePos} rotation={planeRot}>
            {/* Subtle translucent plane */}
            <mesh>
                <planeGeometry args={[maxDim, maxDim]} />
                <meshBasicMaterial
                    color={inverted ? '#f43f5e' : '#f59e0b'}
                    transparent
                    opacity={0.12}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            {/* Outline border */}
            <lineSegments>
                <edgesGeometry args={[new THREE.PlaneGeometry(maxDim, maxDim)]} />
                <lineBasicMaterial color={inverted ? '#fb7185' : '#fbbf24'} transparent opacity={0.5} />
            </lineSegments>
        </group>
    );
}

function SceneContent({
    meshType,
    isWireframe,
    isXRay,
    showEdges,
    autoRotate,
    showGrid,
    selectedId,
    selectedComponentInfo,
    hiddenMeshIds,
    inspectionMode,
    measurementData,
    sectionConfig,
    annotationSettings,
    onSelectComponent,
    onMeasureClick,
    onSceneExtracted,
    forwardedRef,
}: SceneContentProps) {
    const { camera, size, gl, invalidate } = useThree();
    const modelGroupRef = useRef<THREE.Group>(null);
    const controlsRef = useRef<any>(null);
    const [gridPositionY, setGridPositionY] = useState<number>(-1.0);
    const [modelBounds, setModelBounds] = useState<THREE.Box3 | null>(null);

    // Enable renderer local clipping planes for Section View
    useEffect(() => {
        gl.localClippingEnabled = true;
    }, [gl]);

    // Compute actual Clipping Plane from Section Config & Loaded Bounding Box
    const activeClippingPlanes = useMemo(() => {
        if (!sectionConfig.enabled || !modelBounds || modelBounds.isEmpty()) {
            return undefined;
        }

        const { axis, inverted, offset } = sectionConfig;
        const min = modelBounds.min;
        const max = modelBounds.max;

        let normal = new THREE.Vector3(1, 0, 0);
        let coordMin = min.x;
        let coordMax = max.x;

        if (axis === 'y') {
            normal = new THREE.Vector3(0, 1, 0);
            coordMin = min.y;
            coordMax = max.y;
        } else if (axis === 'z') {
            normal = new THREE.Vector3(0, 0, 1);
            coordMin = min.z;
            coordMax = max.z;
        }

        const slicePos = coordMin + offset * (coordMax - coordMin);

        if (inverted) {
            normal.negate();
            const plane = new THREE.Plane(normal, slicePos);
            return [plane];
        } else {
            const plane = new THREE.Plane(normal, -slicePos);
            return [plane];
        }
    }, [sectionConfig, modelBounds]);

    // Compute and fit camera
    const fitCameraToModel = useCallback((w?: number, h?: number, targetBox?: THREE.Box3) => {
        if (!modelGroupRef.current) return;

        const container = gl.domElement?.parentElement;
        const rect = container ? container.getBoundingClientRect() : null;
        const width = w || (rect && rect.width > 0 ? rect.width : size.width);
        const height = h || (rect && rect.height > 0 ? rect.height : size.height);

        if (width <= 0 || height <= 0) {
            return;
        }

        modelGroupRef.current.updateWorldMatrix(true, true);

        const box = targetBox || new THREE.Box3().setFromObject(modelGroupRef.current);
        if (box.isEmpty()) return;

        const center = new THREE.Vector3();
        box.getCenter(center);

        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);

        const radius = Math.max(sphere.radius, 1.2);
        const perspCamera = camera as THREE.PerspectiveCamera;

        if (perspCamera && perspCamera.isPerspectiveCamera) {
            const aspect = width / height;
            perspCamera.aspect = aspect;

            const fovY = (perspCamera.fov * Math.PI) / 180;
            const fovX = 2 * Math.atan(Math.tan(fovY / 2) * aspect);

            const distY = radius / Math.sin(fovY / 2);
            const distX = radius / Math.sin(fovX / 2);
            const cameraDistance = Math.max(distY, distX) * 1.30;

            const direction = new THREE.Vector3(1.0, 0.75, 1.25).normalize();

            perspCamera.position.copy(center).addScaledVector(direction, cameraDistance);
            perspCamera.near = Math.max(0.01, cameraDistance / 100);
            perspCamera.far = Math.max(1000, cameraDistance * 100);
            perspCamera.lookAt(center);
            perspCamera.updateProjectionMatrix();

            if (controlsRef.current) {
                controlsRef.current.target.copy(center);
                controlsRef.current.update();
            }

            if (!targetBox) {
                setGridPositionY(box.min.y - 0.01);
            }
            invalidate();
        }
    }, [camera, gl, size.width, size.height, invalidate]);

    // View preset camera position handler
    const applyViewPreset = useCallback((preset: CADViewPreset) => {
        if (!modelGroupRef.current) return;
        modelGroupRef.current.updateWorldMatrix(true, true);

        const box = new THREE.Box3().setFromObject(modelGroupRef.current);
        if (box.isEmpty()) return;

        const center = new THREE.Vector3();
        box.getCenter(center);

        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);
        const radius = Math.max(sphere.radius, 1.2);

        const perspCamera = camera as THREE.PerspectiveCamera;
        if (!perspCamera || !perspCamera.isPerspectiveCamera) return;

        const fovY = (perspCamera.fov * Math.PI) / 180;
        const cameraDistance = (radius / Math.sin(fovY / 2)) * 1.35;

        let dir = new THREE.Vector3(1.0, 0.75, 1.25).normalize();
        switch (preset) {
            case 'top':
                dir = new THREE.Vector3(0, 1, 0.0001).normalize();
                break;
            case 'bottom':
                dir = new THREE.Vector3(0, -1, 0.0001).normalize();
                break;
            case 'front':
                dir = new THREE.Vector3(0, 0, 1).normalize();
                break;
            case 'back':
                dir = new THREE.Vector3(0, 0, -1).normalize();
                break;
            case 'right':
                dir = new THREE.Vector3(1, 0, 0).normalize();
                break;
            case 'left':
                dir = new THREE.Vector3(-1, 0, 0).normalize();
                break;
            case 'isometric':
            default:
                dir = new THREE.Vector3(1.0, 0.75, 1.25).normalize();
                break;
        }

        perspCamera.position.copy(center).addScaledVector(dir, cameraDistance);
        perspCamera.lookAt(center);
        perspCamera.updateProjectionMatrix();

        if (controlsRef.current) {
            controlsRef.current.target.copy(center);
            controlsRef.current.update();
        }
        invalidate();
    }, [camera, invalidate]);

    // Focus on specific object
    const focusOnObject = useCallback((name: string) => {
        if (!modelGroupRef.current) return;
        let targetObj: THREE.Object3D | null = null;
        modelGroupRef.current.traverse((child) => {
            if (child.name === name) {
                targetObj = child;
            }
        });

        if (targetObj) {
            const box = new THREE.Box3().setFromObject(targetObj);
            fitCameraToModel(undefined, undefined, box);
        }
    }, [fitCameraToModel]);

    // Expose imperative handle
    useImperativeHandle(forwardedRef, () => ({
        fitCamera: () => fitCameraToModel(),
        setViewPreset: (preset: CADViewPreset) => applyViewPreset(preset),
        focusObject: (name: string) => focusOnObject(name),
    }), [fitCameraToModel, applyViewPreset, focusOnObject]);

    // Extract scene hierarchy and telemetry whenever model changes
    useEffect(() => {
        if (!modelGroupRef.current) return;

        modelGroupRef.current.updateWorldMatrix(true, true);
        const overallBox = new THREE.Box3().setFromObject(modelGroupRef.current);
        const overallSize = new THREE.Vector3();
        overallBox.getSize(overallSize);
        setModelBounds(overallBox);

        const components: CADComponentInfo[] = [];
        let totalTriangles = 0;
        let totalVertices = 0;

        modelGroupRef.current.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                const geom = child.geometry;
                const posAttr = geom.attributes.position;
                const vCount = posAttr ? posAttr.count : 0;
                const tCount = geom.index ? Math.floor(geom.index.count / 3) : Math.floor(vCount / 3);

                totalVertices += vCount;
                totalTriangles += tCount;

                const box = new THREE.Box3().setFromObject(child);
                const sizeVec = new THREE.Vector3();
                box.getSize(sizeVec);

                const worldPos = new THREE.Vector3();
                child.getWorldPosition(worldPos);

                const mat = Array.isArray(child.material) ? child.material[0] : child.material;
                const standardMat = mat as THREE.MeshStandardMaterial;

                components.push({
                    id: child.uuid,
                    name: child.name || `Component_${components.length + 1}`,
                    type: child.type,
                    geometryType: geom.type || 'BufferGeometry',
                    visible: child.visible,
                    vertexCount: vCount,
                    triangleCount: tCount,
                    position: { x: child.position.x, y: child.position.y, z: child.position.z },
                    worldPosition: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
                    rotation: {
                        x: (child.rotation.x * 180) / Math.PI,
                        y: (child.rotation.y * 180) / Math.PI,
                        z: (child.rotation.z * 180) / Math.PI,
                    },
                    scale: { x: child.scale.x, y: child.scale.y, z: child.scale.z },
                    dimensions: { x: sizeVec.x, y: sizeVec.y, z: sizeVec.z },
                    boundingBox: {
                        min: [box.min.x, box.min.y, box.min.z],
                        max: [box.max.x, box.max.y, box.max.z],
                    },
                    childrenCount: child.children.length,
                    materialType: standardMat?.type || 'MeshStandardMaterial',
                    materialName: standardMat?.name || undefined,
                    materialColor: standardMat?.color ? `#${standardMat.color.getHexString()}` : '#38bdf8',
                    metalness: standardMat?.metalness,
                    roughness: standardMat?.roughness,
                    objectRef: child,
                });
            }
        });

        const summary: CADSceneSummary = {
            totalComponents: components.length,
            totalMeshes: components.length,
            totalTriangles,
            totalVertices,
            overallDimensions: { x: overallSize.x, y: overallSize.y, z: overallSize.z },
            boundingBox: {
                min: [overallBox.min.x, overallBox.min.y, overallBox.min.z],
                max: [overallBox.max.x, overallBox.max.y, overallBox.max.z],
            },
        };

        onSceneExtracted(components, summary);
    }, [meshType, onSceneExtracted]);

    // Attach ResizeObserver to container DOM element
    useEffect(() => {
        const container = gl.domElement?.parentElement;
        if (!container) return;

        const handleResize = () => {
            const rect = container.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                gl.setSize(rect.width, rect.height, false);
                gl.setViewport(0, 0, rect.width, rect.height);
                fitCameraToModel(rect.width, rect.height);
            }
        };

        const observer = new ResizeObserver(() => {
            handleResize();
        });

        observer.observe(container);
        handleResize();

        return () => {
            observer.disconnect();
        };
    }, [gl, fitCameraToModel]);

    return (
        <>
            <color attach="background" args={['#070B14']} />
            <ambientLight intensity={1.1} />
            <directionalLight position={[10, 15, 8]} intensity={1.9} />
            <directionalLight position={[-10, -10, -5]} intensity={0.7} color="#93c5fd" />
            <pointLight position={[0, 6, 0]} intensity={0.9} />

            <OrbitControls
                ref={controlsRef}
                autoRotate={autoRotate && inspectionMode !== 'measure'}
                autoRotateSpeed={1.5}
                enableZoom={true}
                enablePan={true}
                makeDefault
            />

            {showGrid && (
                <Grid
                    infiniteGrid
                    cellSize={0.5}
                    sectionSize={2}
                    cellColor="#1e293b"
                    sectionColor="#334155"
                    fadeDistance={30}
                    position={[0, gridPositionY, 0]}
                />
            )}

            <group ref={modelGroupRef} position={[0, 0, 0]}>
                <CADModelMeshes
                    meshType={meshType}
                    isWireframe={isWireframe}
                    isXRay={isXRay}
                    showEdges={showEdges}
                    selectedId={selectedId}
                    hiddenMeshIds={hiddenMeshIds}
                    clippingPlanes={activeClippingPlanes}
                    inspectionMode={inspectionMode}
                    onSelectComponent={onSelectComponent}
                    onMeasureClick={onMeasureClick}
                />
            </group>

            {/* Section Plane 3D Visualizer Helper */}
            <SectionPlaneHelper
                sectionConfig={sectionConfig}
                modelBounds={modelBounds}
                visible={annotationSettings.showSectionPlane}
            />

            {/* Multi-Measurement Visualizer */}
            <MultiMeasurementVisualizer
                data={measurementData}
                showLabels={annotationSettings.showMeasurementLabels}
            />

            {/* Selected Component 3D Billboard Label */}
            <SelectedComponentLabel
                component={selectedComponentInfo}
                visible={annotationSettings.showComponentLabels}
            />
        </>
    );
}

export interface CADViewer3DProps {
    meshType: string;
    isWireframe: boolean;
    isXRay: boolean;
    showEdges: boolean;
    autoRotate: boolean;
    showGrid: boolean;
    sessionId: number;
    selectedId: string | null;
    selectedComponentInfo: CADComponentInfo | null;
    hiddenMeshIds: Set<string>;
    inspectionMode: CADInspectionMode;
    measurementData: CADMeasurementData;
    sectionConfig: CADSectionConfig;
    annotationSettings: CADAnnotationSettings;
    onSelectComponent: (obj: THREE.Object3D) => void;
    onMeasureClick: (point: THREE.Vector3) => void;
    onClearSelection: () => void;
    onSceneExtracted: (components: CADComponentInfo[], summary: CADSceneSummary) => void;
}

export const CADViewer3D = forwardRef<CADViewer3DHandle, CADViewer3DProps>(({
    meshType,
    isWireframe,
    isXRay,
    showEdges,
    autoRotate,
    showGrid,
    sessionId,
    selectedId,
    selectedComponentInfo,
    hiddenMeshIds,
    inspectionMode,
    measurementData,
    sectionConfig,
    annotationSettings,
    onSelectComponent,
    onMeasureClick,
    onClearSelection,
    onSceneExtracted,
}, ref) => {
    return (
        <Canvas
            key={`cad-canvas-${sessionId}-${meshType}`}
            camera={{ position: [3, 2.5, 3.5], fov: 45, near: 0.1, far: 1000 }}
            style={{ width: '100%', height: '100%', display: 'block' }}
            gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance', localClippingEnabled: true }}
            resize={{ debounce: { scroll: 50, resize: 0 }, scroll: false }}
            onPointerMissed={() => {
                if (inspectionMode === 'select') {
                    onClearSelection();
                }
            }}
        >
            <SceneContent
                meshType={meshType}
                isWireframe={isWireframe}
                isXRay={isXRay}
                showEdges={showEdges}
                autoRotate={autoRotate}
                showGrid={showGrid}
                selectedId={selectedId}
                selectedComponentInfo={selectedComponentInfo}
                hiddenMeshIds={hiddenMeshIds}
                inspectionMode={inspectionMode}
                measurementData={measurementData}
                sectionConfig={sectionConfig}
                annotationSettings={annotationSettings}
                onSelectComponent={onSelectComponent}
                onMeasureClick={onMeasureClick}
                onSceneExtracted={onSceneExtracted}
                forwardedRef={ref}
            />
        </Canvas>
    );
});
