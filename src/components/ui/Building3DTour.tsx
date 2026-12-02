import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  Compass,
  Maximize2,
  Minimize2,
  MoveUp,
  MoveDown,
  RotateCcw,
  Sun,
  Moon,
  DoorOpen,
} from 'lucide-react'
import type { PropertyListing } from '../../data/properties'

interface Building3DTourProps {
  property: PropertyListing
  autoEnter?: boolean
}

interface Waypoint {
  id: string
  step: string
  label: string
  note: string
  pos: [number, number, number]
  yaw: number
  pitch: number
}

const WAYPOINTS: Waypoint[] = [
  {
    id: 'exterior',
    step: '01',
    label: 'Exterior Portal',
    note: 'Cantilevered concrete entry canopy & double-height glass portal',
    pos: [0, 2.25, 13.0],
    yaw: 0,
    pitch: -0.05,
  },
  {
    id: 'foyer',
    step: '02',
    label: 'Grand Foyer',
    note: 'Travertine gallery foyer opening into the double-volume atrium',
    pos: [-0.2, 1.75, 4.2],
    yaw: -0.1,
    pitch: -0.03,
  },
  {
    id: 'lounge',
    step: '03',
    label: 'Living Lounge',
    note: 'Floor-to-ceiling low-E glazing overlooking terrace & infinity pool',
    pos: [-0.9, 1.68, -0.4],
    yaw: 0.45,
    pitch: -0.05,
  },
  {
    id: 'kitchen',
    step: '04',
    label: 'Kitchen & Dining',
    note: 'Waterfall marble culinary island with brushed bronze pendants',
    pos: [2.4, 1.72, 0.3],
    yaw: -0.38,
    pitch: -0.06,
  },
  {
    id: 'suite',
    step: '05',
    label: 'Primary Suite',
    note: 'Private master sanctuary & cantilevered horizon balcony',
    pos: [0.3, 1.72, -5.8],
    yaw: 0.14,
    pitch: -0.04,
  },
]

interface PaletteConfig {
  wallHex: number
  floorHex: number
  timberHex: number
  stoneHex: number
  fabricHex: number
  waterHex: number
}

function getPropertyPalette(property: PropertyListing): PaletteConfig {
  const isAbuja = property.region.toLowerCase() === 'abuja'
  const isLekki = property.location.toLowerCase().includes('lekki')

  if (isAbuja) {
    return {
      wallHex: 0xf4efe4,
      floorHex: 0xdccbb3,
      timberHex: 0x7c4e2d,
      stoneHex: 0xb79f81,
      fabricHex: 0x4b4844,
      waterHex: 0x1e8896,
    }
  }
  if (isLekki) {
    return {
      wallHex: 0xf1f0ec,
      floorHex: 0xd2ccc2,
      timberHex: 0x6b4426,
      stoneHex: 0x35373b,
      fabricHex: 0x2f353b,
      waterHex: 0x1a96a8,
    }
  }
  return {
    wallHex: 0xf6f4ee,
    floorHex: 0xe6dfd3,
    timberHex: 0x875832,
    stoneHex: 0x9e9589,
    fabricHex: 0xd8d2c7,
    waterHex: 0x1ba2b8,
  }
}

export default function Building3DTour({ property, autoEnter = true }: Building3DTourProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [activeWaypoint, setActiveWaypoint] = useState<string>(autoEnter ? 'foyer' : 'exterior')
  const [lighting, setLighting] = useState<'day' | 'evening'>('day')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [webglError, setWebglError] = useState(false)
  const [hasEntered, setHasEntered] = useState(autoEnter)

  const palette = useMemo(() => getPropertyPalette(property), [property])

  // Shared mutable camera target state accessed by the animation loop
  const navRef = useRef({
    currentPos: new THREE.Vector3(...(autoEnter ? WAYPOINTS[0].pos : WAYPOINTS[0].pos)),
    targetPos: new THREE.Vector3(...(autoEnter ? WAYPOINTS[1].pos : WAYPOINTS[0].pos)),
    yaw: WAYPOINTS[0].yaw,
    targetYaw: autoEnter ? WAYPOINTS[1].yaw : WAYPOINTS[0].yaw,
    pitch: WAYPOINTS[0].pitch,
    targetPitch: autoEnter ? WAYPOINTS[1].pitch : WAYPOINTS[0].pitch,
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
  })

  // Trigger smooth exterior-to-interior portal fly-in shortly after mount when autoEnter=true
  useEffect(() => {
    const start = WAYPOINTS[0]
    navRef.current.currentPos.set(...start.pos)
    navRef.current.yaw = start.yaw
    navRef.current.pitch = start.pitch

    if (!autoEnter) {
      navRef.current.targetPos.set(...start.pos)
      navRef.current.targetYaw = start.yaw
      navRef.current.targetPitch = start.pitch
      return
    }

    // Hold briefly at the facade entrance, then glide straight inside to Living Lounge edge
    navRef.current.targetPos.set(...start.pos)
    navRef.current.targetYaw = start.yaw
    navRef.current.targetPitch = start.pitch

    const timer = window.setTimeout(() => {
      const lounge = WAYPOINTS[1]
      navRef.current.targetPos.set(...lounge.pos)
      navRef.current.targetYaw = lounge.yaw
      navRef.current.targetPitch = lounge.pitch
      setActiveWaypoint(lounge.id)
      setHasEntered(true)
    }, 550)

    return () => window.clearTimeout(timer)
  }, [autoEnter, property.id])

  const goToWaypoint = (wp: Waypoint) => {
    navRef.current.targetPos.set(...wp.pos)
    navRef.current.targetYaw = wp.yaw
    navRef.current.targetPitch = wp.pitch
    setActiveWaypoint(wp.id)
    setHasEntered(wp.id !== 'exterior')
  }

  const stepCamera = (forwardDelta: number) => {
    const forwardX = -Math.sin(navRef.current.targetYaw) * forwardDelta
    const forwardZ = -Math.cos(navRef.current.targetYaw) * forwardDelta
    const nextX = THREE.MathUtils.clamp(navRef.current.targetPos.x + forwardX, -4.4, 4.8)
    const nextZ = THREE.MathUtils.clamp(navRef.current.targetPos.z + forwardZ, -9.8, 14.2)
    navRef.current.targetPos.set(nextX, navRef.current.targetPos.y, nextZ)
    setHasEntered(nextZ < 6.0)
  }

  const replayEntrance = () => {
    const ext = WAYPOINTS[0]
    const foyer = WAYPOINTS[1]
    navRef.current.currentPos.set(...ext.pos)
    navRef.current.targetPos.set(...foyer.pos)
    navRef.current.yaw = ext.yaw
    navRef.current.targetYaw = foyer.yaw
    navRef.current.pitch = ext.pitch
    navRef.current.targetPitch = foyer.pitch
    setActiveWaypoint(foyer.id)
    setHasEntered(true)
  }

  const toggleFullscreen = async () => {
    if (!containerRef.current) return
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen()
        setIsFullscreen(true)
      } else {
        await document.exitFullscreen()
        setIsFullscreen(false)
      }
    } catch {
      setIsFullscreen((prev) => !prev)
    }
  }

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Build Three.js scene
  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      setWebglError(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 500)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = lighting === 'day' ? 1.15 : 0.92
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const isDay = lighting === 'day'
    scene.background = new THREE.Color(isDay ? 0xdde7ef : 0x11151d)
    scene.fog = new THREE.Fog(isDay ? 0xdde7ef : 0x11151d, 18, 42)

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || 800) / (container.clientHeight || 500),
      0.1,
      80
    )

    // Lighting
    const ambient = new THREE.AmbientLight(isDay ? 0xfff5e8 : 0x8ea4c8, isDay ? 0.95 : 0.45)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight(
      isDay ? 0xfff8ee : 0x3b4e70,
      isDay ? 0xc2b29b : 0x1c1814,
      isDay ? 0.85 : 0.4
    )
    scene.add(hemi)

    const sun = new THREE.DirectionalLight(isDay ? 0xfff1d6 : 0x6f8cc4, isDay ? 1.65 : 0.4)
    sun.position.set(-10, 14, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    scene.add(sun)

    // Interior warm architectural cove/pendant point lights
    const lightPositions: Array<[number, number, number, number]> = [
      [0, 3.6, 4.0, isDay ? 1.1 : 2.3],
      [-0.8, 3.8, -1.6, isDay ? 1.0 : 2.4],
      [3.3, 3.2, -2.0, isDay ? 1.1 : 2.5],
      [0.2, 3.4, -7.8, isDay ? 0.9 : 2.2],
      [0, 3.2, 7.6, isDay ? 0.7 : 2.0],
    ]
    lightPositions.forEach(([lx, ly, lz, intensity]) => {
      const pt = new THREE.PointLight(0xffdfb4, intensity, 11)
      pt.position.set(lx, ly, lz)
      scene.add(pt)
    })

    // Materials
    const wallMat = new THREE.MeshStandardMaterial({ color: palette.wallHex, roughness: 0.78 })
    const floorMat = new THREE.MeshStandardMaterial({
      color: palette.floorHex,
      roughness: 0.28,
      metalness: 0.06,
    })
    const timberMat = new THREE.MeshStandardMaterial({ color: palette.timberHex, roughness: 0.52 })
    const stoneMat = new THREE.MeshStandardMaterial({ color: palette.stoneHex, roughness: 0.82 })
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1d1e20,
      roughness: 0.35,
      metalness: 0.65,
    })
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xb98552,
      roughness: 0.3,
      metalness: 0.75,
    })
    const coralMat = new THREE.MeshStandardMaterial({ color: 0xee6338, roughness: 0.5 })
    const fabricMat = new THREE.MeshStandardMaterial({ color: palette.fabricHex, roughness: 0.9 })
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.9 })
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d9,
      emissive: 0xffd79b,
      emissiveIntensity: isDay ? 0.7 : 1.9,
    })
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8eef5,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.1,
    })

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      castShadow = false
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      scene.add(mesh)
      return mesh
    }

    // 1. Exterior Grounds & Approach Walkway (z = 16 -> 6)
    addBox(42, 0.2, 42, 0, -0.1, 2, stoneMat)
    addBox(3.4, 0.12, 10, 0, 0.06, 11.2, floorMat) // entrance walkway
    // Exterior Infinity Pool Terrace on Left & Rear
    const poolMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.14, 15),
      new THREE.MeshStandardMaterial({
        color: palette.waterHex,
        roughness: 0.1,
        metalness: 0.2,
      })
    )
    poolMesh.position.set(-9.5, 0.04, -3.5)
    scene.add(poolMesh)

    // Pool deck apron
    addBox(4.2, 0.14, 15.6, -6.9, 0.07, -3.5, timberMat)

    // Palms & tropical planter boxes outside facade
    ;[-3.1, 3.1].forEach((px) => {
      addBox(1.5, 0.65, 1.5, px, 0.33, 8.3, stoneMat, true)
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 3.4, 8), timberMat)
      trunk.position.set(px, 2.2, 8.3)
      scene.add(trunk)
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 1.5, 7),
        new THREE.MeshStandardMaterial({ color: 0x2e6f4e, roughness: 0.85 })
      )
      canopy.position.set(px, 4.1, 8.3)
      scene.add(canopy)
    })

    // 2. Main Villa Slab, Roof Cantilevers & Ceiling
    addBox(11.6, 0.24, 18.2, 0, 0.12, -2.6, floorMat) // Interior polished floor
    addBox(12.2, 0.35, 19.6, 0, 4.35, -2.2, ceilingMat, true) // Roof slab
    // Dramatic Exterior Entrance Cantilever Overhang
    addBox(10.6, 0.42, 3.8, 0, 4.15, 7.6, wallMat, true)
    addBox(6.8, 0.06, 0.16, 0, 3.92, 8.9, ledMat) // Soffit LED strip

    // Exterior Left/Right Wing Walls Framing the Entrance Portal (Portal opening: x = -1.6 to +1.6)
    addBox(4.2, 4.2, 0.35, -3.7, 2.1, 6.4, wallMat, true)
    addBox(4.2, 4.2, 0.35, 3.7, 2.1, 6.4, wallMat, true)
    addBox(3.4, 1.15, 0.35, 0, 3.65, 6.4, timberMat, true) // Portal lintel

    // Perforated Architectural Brise-Soleil Fins flanking Entrance
    for (let i = 0; i < 6; i++) {
      addBox(0.08, 3.9, 0.48, -5.2 + i * 0.5, 2.05, 6.75, darkMetalMat, true)
      addBox(0.08, 3.9, 0.48, 2.7 + i * 0.5, 2.05, 6.75, darkMetalMat, true)
    }

    // Open Pivot Glass Portal Doors framing the center threshold (clear walkthrough aisle x = -1.4..+1.4)
    addBox(0.14, 3.1, 0.22, -1.68, 1.65, 6.4, darkMetalMat)
    addBox(0.14, 3.1, 0.22, 1.68, 1.65, 6.4, darkMetalMat)
    const leftDoor = addBox(1.25, 2.98, 0.05, -1.35, 1.62, 5.65, glassMat)
    leftDoor.rotation.y = 0.95
    addBox(0.1, 1.0, 0.06, -1.05, 1.5, 5.35, bronzeMat)

    // 3. Interior Envelope Walls (Left Panoramic Glass Wall, Right Timber & Feature Wall, Rear Balcony Slider)
    addBox(0.28, 4.2, 18.0, 5.65, 2.1, -2.6, wallMat) // Right exterior solid wall
    // Vertical timber slat wall in Foyer/Lounge (right side)
    for (let i = 0; i < 14; i++) {
      addBox(0.1, 3.9, 0.14, 5.45, 2.1, 4.4 - i * 0.55, timberMat)
    }

    // Left Wall: Structural Columns + Full Floor-to-Ceiling Low-E Glass overlooking Pool
    addBox(0.45, 4.2, 0.45, -5.55, 2.1, 6.2, stoneMat)
    addBox(0.45, 4.2, 0.45, -5.55, 2.1, -0.5, stoneMat)
    addBox(0.45, 4.2, 0.45, -5.55, 2.1, -6.8, stoneMat)
    addBox(0.45, 4.2, 0.45, -5.55, 2.1, -11.4, stoneMat)
    addBox(0.06, 3.9, 17.5, -5.55, 2.1, -2.6, glassMat)

    // Rear Panoramic Balcony Wall (z = -11.5)
    addBox(0.06, 3.9, 0.06, 0, 2.1, -11.5, glassMat)
    addBox(11.4, 3.9, 0.06, 0, 2.1, -11.5, glassMat)
    addBox(11.6, 0.12, 3.2, 0, 0.1, -13.1, timberMat) // Rear balcony deck
    addBox(11.4, 1.0, 0.05, 0, 0.65, -14.6, glassMat) // Glass railing

    // Recessed Ceiling Cove LED Strips
    addBox(0.14, 0.05, 14.0, -3.5, 4.16, -2.5, ledMat)
    addBox(0.14, 0.05, 14.0, 3.5, 4.16, -2.5, ledMat)

    // 4. Grand Foyer Furniture (Floating Staircase on Left + Console + Coral Vessel)
    for (let s = 0; s < 8; s++) {
      addBox(1.5, 0.12, 0.42, -4.4, 0.45 + s * 0.38, 4.6 - s * 0.55, timberMat, true)
    }
    addBox(0.05, 1.1, 4.4, -3.65, 2.1, 2.6, glassMat) // Stair glass guard

    // Feature Console at x = 4.6, z = 3.2
    addBox(0.65, 0.82, 2.1, 4.9, 0.65, 3.1, stoneMat, true)
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.48, 16), coralMat)
    vase.position.set(4.9, 1.3, 3.1)
    scene.add(vase)

    // 5. Living Lounge Furniture (z = -0.2 to -3.6, centered x = -1.1)
    addBox(4.2, 0.03, 3.2, -1.2, 0.25, -2.0, new THREE.MeshStandardMaterial({ color: 0xcdc6ba, roughness: 0.95 })) // Rug
    // Sectional L-Sofa
    addBox(2.9, 0.42, 1.0, -1.2, 0.45, -3.1, fabricMat, true)
    addBox(2.9, 0.55, 0.22, -1.2, 0.82, -3.52, fabricMat, true)
    addBox(1.0, 0.42, 2.2, -2.4, 0.45, -2.0, fabricMat, true)
    // Accent Coral & Emerald Cushions
    addBox(0.42, 0.36, 0.18, -0.4, 0.78, -3.28, coralMat)
    addBox(0.42, 0.36, 0.18, -1.9, 0.78, -3.28, new THREE.MeshStandardMaterial({ color: 0x0f9d7a, roughness: 0.85 }))
    // Travertine Coffee Table
    addBox(1.4, 0.34, 0.9, -0.9, 0.42, -1.65, stoneMat, true)
    // Accent Lounge Chair
    addBox(0.85, 0.42, 0.82, 0.9, 0.45, -1.65, timberMat, true)
    addBox(0.75, 0.16, 0.72, 0.9, 0.7, -1.65, fabricMat)

    // 6. Kitchen & Dining Island (Right Zone: x = 2.6..5.4, z = 0.2..-4.2)
    addBox(1.1, 0.92, 3.2, 3.4, 0.7, -2.1, wallMat, true) // Waterfall Marble Island
    addBox(1.22, 0.08, 3.3, 3.4, 1.18, -2.1, ceilingMat) // Island Top
    // Back Kitchen Matte Cabinetry
    addBox(0.7, 3.4, 4.2, 5.15, 1.9, -2.1, darkMetalMat, true)
    addBox(0.08, 1.2, 3.6, 4.8, 1.85, -2.1, ledMat) // Backsplash warm strip
    // 3 Bronze Pendants above island
    ;[-3.0, -2.1, -1.2].forEach((pz) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 6), darkMetalMat)
      cord.position.set(3.4, 3.45, pz)
      scene.add(cord)
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.22, 16), bronzeMat)
      shade.position.set(3.4, 2.65, pz)
      scene.add(shade)
    })

    // 7. Partial Room Divider into Primary Suite (z = -5.2)
    addBox(5.2, 4.1, 0.24, 3.0, 2.1, -5.2, wallMat, true)
    addBox(1.8, 4.1, 0.24, -4.6, 2.1, -5.2, stoneMat, true)

    // 8. Primary Suite Zone (z = -6.2 to -10.8)
    addBox(2.4, 0.4, 2.5, 0.2, 0.44, -8.8, timberMat, true) // Bed Platform
    addBox(2.0, 0.28, 2.2, 0.2, 0.74, -8.8, new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.85 })) // Mattress
    addBox(2.8, 1.45, 0.16, 0.2, 1.15, -10.0, fabricMat, true) // Headboard
    addBox(0.75, 0.45, 0.45, 0.65, 0.94, -9.5, coralMat) // Throw Runner
    addBox(0.75, 0.45, 0.45, -0.25, 0.94, -9.5, coralMat)
    // Nightstands & lamps
    ;[-1.25, 1.65].forEach((nx) => {
      addBox(0.5, 0.5, 0.5, nx, 0.48, -9.7, timberMat)
      addBox(0.22, 0.24, 0.22, nx, 0.86, -9.7, ledMat)
    })

    // Pointer, Wheel & Keyboard Event Listeners
    const dom = renderer.domElement
    const nav = navRef.current

    const onPointerDown = (e: PointerEvent) => {
      nav.dragging = true
      nav.lastX = e.clientX
      nav.lastY = e.clientY
      dom.setPointerCapture(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!nav.dragging) return
      const dx = e.clientX - nav.lastX
      const dy = e.clientY - nav.lastY
      nav.lastX = e.clientX
      nav.lastY = e.clientY
      nav.targetYaw += dx * 0.0052
      nav.targetPitch = THREE.MathUtils.clamp(nav.targetPitch + dy * 0.0042, -0.65, 0.65)
    }

    const onPointerUp = (e: PointerEvent) => {
      nav.dragging = false
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId)
      }
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      stepCamera(e.deltaY < 0 ? 1.1 : -1.1)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
        nav.keys.add(e.key.toLowerCase())
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      nav.keys.delete(e.key.toLowerCase())
    }

    dom.addEventListener('pointerdown', onPointerDown)
    dom.addEventListener('pointermove', onPointerMove)
    dom.addEventListener('pointerup', onPointerUp)
    dom.addEventListener('pointercancel', onPointerUp)
    dom.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 800
      const h = container.clientHeight || 500
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    let rafId = 0
    const renderLoop = () => {
      // Handle held WASD / Arrow movement
      if (nav.keys.has('w') || nav.keys.has('arrowup')) {
        const fx = -Math.sin(nav.targetYaw) * 0.1
        const fz = -Math.cos(nav.targetYaw) * 0.1
        nav.targetPos.x = THREE.MathUtils.clamp(nav.targetPos.x + fx, -4.4, 4.8)
        nav.targetPos.z = THREE.MathUtils.clamp(nav.targetPos.z + fz, -9.8, 14.2)
      }
      if (nav.keys.has('s') || nav.keys.has('arrowdown')) {
        const bx = Math.sin(nav.targetYaw) * 0.1
        const bz = Math.cos(nav.targetYaw) * 0.1
        nav.targetPos.x = THREE.MathUtils.clamp(nav.targetPos.x + bx, -4.4, 4.8)
        nav.targetPos.z = THREE.MathUtils.clamp(nav.targetPos.z + bz, -9.8, 14.2)
      }
      if (nav.keys.has('a') || nav.keys.has('arrowleft')) {
        nav.targetYaw += 0.025
      }
      if (nav.keys.has('d') || nav.keys.has('arrowright')) {
        nav.targetYaw -= 0.025
      }

      // Smooth damped interpolation
      nav.currentPos.lerp(nav.targetPos, 0.06)
      nav.yaw += (nav.targetYaw - nav.yaw) * 0.08
      nav.pitch += (nav.targetPitch - nav.pitch) * 0.08

      camera.position.copy(nav.currentPos)
      const euler = new THREE.Euler(nav.pitch, nav.yaw, 0, 'YXZ')
      camera.quaternion.setFromEuler(euler)

      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(renderLoop)
    }

    rafId = window.requestAnimationFrame(renderLoop)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      dom.removeEventListener('pointerdown', onPointerDown)
      dom.removeEventListener('pointermove', onPointerMove)
      dom.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointercancel', onPointerUp)
      dom.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      scene.traverse((obj: THREE.Object3D) => {
        const mesh = obj as unknown as {
          isMesh?: boolean
          geometry?: THREE.BufferGeometry
          material?: THREE.Material | THREE.Material[]
        }
        if (mesh.isMesh) {
          mesh.geometry?.dispose()
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : mesh.material
              ? [mesh.material]
              : []
          mats.forEach((m) => m.dispose())
        }
      })
      renderer.dispose()
    }
  }, [lighting, palette])

  const currentWaypointObj = WAYPOINTS.find((w) => w.id === activeWaypoint) ?? WAYPOINTS[1]

  if (webglError) {
    return (
      <div className="relative rounded-none overflow-hidden border border-[var(--border)] bg-[#141413] text-white">
        <img
          src={property.image}
          alt={property.name}
          className="w-full aspect-[16/11] object-cover opacity-80"
        />
        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Architectural Walkthrough Preview
          </div>
          <div className="font-display text-2xl font-extrabold uppercase mt-1">{property.name}</div>
          <p className="text-xs text-white/75 mt-1">
            Interactive WebGL 3D view is unavailable in this browser context. Showing verified architectural photography.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative border border-[var(--border-strong)] bg-[#111315] text-white overflow-hidden select-none ${
        isFullscreen ? 'w-screen h-screen rounded-none' : 'rounded-none'
      }`}
    >
      {/* Interactive 3D Viewport */}
      <div
        ref={mountRef}
        aria-label={`Interactive 3D architectural tour inside ${property.name}`}
        className={`w-full cursor-grab active:cursor-grabbing touch-none ${
          isFullscreen ? 'h-full' : 'h-[380px] sm:h-[470px] lg:h-[520px]'
        }`}
      />

      {/* Top Overlay HUD */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/75 backdrop-blur-md border border-white/15 text-xs font-bold uppercase tracking-wider text-white">
            <Compass size={13} className="text-[var(--accent)]" />
            3D Interior Tour · {currentWaypointObj.label}
          </span>
          <span className="hidden md:inline-block px-3 py-1.5 bg-black/65 backdrop-blur-md border border-white/10 text-[11px] text-white/80">
            Drag to look 360° · Scroll / WASD to walk
          </span>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {!hasEntered ? (
            <button
              type="button"
              onClick={replayEntrance}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold cursor-pointer"
            >
              <DoorOpen size={14} /> Step Inside
            </button>
          ) : (
            <button
              type="button"
              onClick={replayEntrance}
              title="Replay Exterior to Interior Entrance"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-black/75 hover:bg-black/90 border border-white/15 text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCcw size={13} /> <span className="hidden sm:inline">Re-Enter Portal</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setLighting((l) => (l === 'day' ? 'evening' : 'day'))}
            aria-label={`Switch to ${lighting === 'day' ? 'Evening LED' : 'Daylight'} lighting`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-black/75 hover:bg-black/90 border border-white/15 text-white text-xs font-semibold cursor-pointer"
          >
            {lighting === 'day' ? <Moon size={13} /> : <Sun size={13} className="text-amber-300" />}
            <span className="hidden sm:inline">{lighting === 'day' ? 'Evening' : 'Daylight'}</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? 'Exit fullscreen 3D tour' : 'Expand fullscreen 3D tour'}
            className="inline-flex items-center justify-center w-8 h-8 bg-black/75 hover:bg-black/90 border border-white/15 text-white cursor-pointer"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Bottom Waypoint & Step Navigation Bar */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/92 via-black/75 to-transparent p-3 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs text-white/80">
          <span className="truncate">{currentWaypointObj.note}</span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => stepCamera(1.4)}
              aria-label="Walk forward inside building"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-semibold cursor-pointer"
            >
              <MoveUp size={12} /> Forward
            </button>
            <button
              type="button"
              onClick={() => stepCamera(-1.4)}
              aria-label="Walk backward"
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[11px] font-semibold cursor-pointer"
            >
              <MoveDown size={12} /> Back
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {WAYPOINTS.map((wp) => {
            const active = activeWaypoint === wp.id
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => goToWaypoint(wp)}
                className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                    : 'bg-black/70 border-white/20 text-white/85 hover:bg-white/15'
                }`}
              >
                {wp.step} {wp.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
