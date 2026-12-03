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
  X,
} from 'lucide-react'
import type { PropertyListing } from '../../data/properties'
import {
  createArtworkTexture,
  createMarbleTileTexture,
  createPlasterTexture,
  createSkyDomeTexture,
  createWaterBumpTexture,
  createWoodPlankTexture,
} from './threeVillaTextures'

interface Building3DTourProps {
  property: PropertyListing
  autoEnter?: boolean
  onExit3D?: () => void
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

// Angled 3/4 perspective coordinates so walls, depth planes & shadows read vividly in 3D
const WAYPOINTS: Waypoint[] = [
  {
    id: 'exterior',
    step: '01',
    label: 'Exterior 3/4 View',
    note: 'Cantilevered soffits, brise-soleil fins & infinity pool approach',
    pos: [-6.4, 3.2, 14.6],
    yaw: -0.44,
    pitch: -0.1,
  },
  {
    id: 'foyer',
    step: '02',
    label: 'Grand Foyer',
    note: 'Double-height travertine foyer, floating oak stair & gallery wall',
    pos: [1.5, 1.8, 4.1],
    yaw: 0.38,
    pitch: -0.05,
  },
  {
    id: 'lounge',
    step: '03',
    label: 'Living Lounge',
    note: 'Sunlight streaming across marble floor & floor-to-ceiling pool glass',
    pos: [1.2, 1.68, -0.3],
    yaw: 0.62,
    pitch: -0.07,
  },
  {
    id: 'kitchen',
    step: '04',
    label: 'Kitchen & Dining',
    note: 'Calacatta waterfall culinary island & brushed bronze pendants',
    pos: [0.8, 1.72, 0.2],
    yaw: -0.58,
    pitch: -0.06,
  },
  {
    id: 'suite',
    step: '05',
    label: 'Master Suite',
    note: 'Acoustic timber suite opening onto the rear panoramic terrace',
    pos: [-1.8, 1.7, -6.2],
    yaw: -0.38,
    pitch: -0.05,
  },
  {
    id: 'terrace',
    step: '06',
    label: 'Rear Deck',
    note: 'Outdoor lounging deck overlooking courtyard & water horizon',
    pos: [3.2, 2.0, -13.6],
    yaw: 2.55,
    pitch: -0.06,
  },
]

interface PaletteConfig {
  wallCss: string
  floorBaseCss: string
  floorVeinCss: string
  woodBaseCss: string
  woodGrainCss: string
  stoneHex: number
  fabricHex: number
  waterHex: number
  accentCss: string
}

function getPropertyPalette(property: PropertyListing): PaletteConfig {
  const isAbuja = property.region.toLowerCase() === 'abuja'
  const isLekki = property.location.toLowerCase().includes('lekki')

  if (isAbuja) {
    return {
      wallCss: '#f4efe5',
      floorBaseCss: '#e5dac6',
      floorVeinCss: '#b69f7d',
      woodBaseCss: '#8a5733',
      woodGrainCss: '#4d2b15',
      stoneHex: 0xb79f81,
      fabricHex: 0x4b4844,
      waterHex: 0x1e8896,
      accentCss: '#ee6338',
    }
  }
  if (isLekki) {
    return {
      wallCss: '#f1f0eb',
      floorBaseCss: '#dcd7cd',
      floorVeinCss: '#928c80',
      woodBaseCss: '#7c4c29',
      woodGrainCss: '#432512',
      stoneHex: 0x35373b,
      fabricHex: 0x2c333a,
      waterHex: 0x1690a4,
      accentCss: '#ee6338',
    }
  }
  return {
    wallCss: '#f6f4ee',
    floorBaseCss: '#ece5d9',
    floorVeinCss: '#b5aa97',
    woodBaseCss: '#936037',
    woodGrainCss: '#523018',
    stoneHex: 0xa2988a,
    fabricHex: 0xded7cb,
    waterHex: 0x18a0b6,
    accentCss: '#ee6338',
  }
}

export default function Building3DTour({
  property,
  autoEnter = true,
  onExit3D,
}: Building3DTourProps) {
  const mountRef = useRef<HTMLDivElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const [activeWaypoint, setActiveWaypoint] = useState<string>(autoEnter ? 'foyer' : 'exterior')
  const [lighting, setLighting] = useState<'day' | 'evening'>('day')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [webglError, setWebglError] = useState(false)
  const [hasEntered, setHasEntered] = useState(autoEnter)

  const palette = useMemo(() => getPropertyPalette(property), [property])

  const navRef = useRef({
    currentPos: new THREE.Vector3(...WAYPOINTS[0].pos),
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

  // Dramatic Exterior 3/4 corner showcase -> Curved entry fly-in through the open glass portal
  useEffect(() => {
    const start = WAYPOINTS[0]
    navRef.current.currentPos.set(...start.pos)
    navRef.current.yaw = start.yaw
    navRef.current.pitch = start.pitch
    navRef.current.targetPos.set(...start.pos)
    navRef.current.targetYaw = start.yaw
    navRef.current.targetPitch = start.pitch

    if (!autoEnter) return

    const step1 = window.setTimeout(() => {
      // Mid-point right outside the open glass threshold
      navRef.current.targetPos.set(0.2, 2.0, 6.2)
      navRef.current.targetYaw = 0.08
      navRef.current.targetPitch = -0.05
    }, 650)

    const step2 = window.setTimeout(() => {
      const foyer = WAYPOINTS[1]
      navRef.current.targetPos.set(...foyer.pos)
      navRef.current.targetYaw = foyer.yaw
      navRef.current.targetPitch = foyer.pitch
      setActiveWaypoint(foyer.id)
      setHasEntered(true)
    }, 1350)

    return () => {
      window.clearTimeout(step1)
      window.clearTimeout(step2)
    }
  }, [autoEnter, property.id])

  const goToWaypoint = (wp: Waypoint) => {
    navRef.current.targetPos.set(...wp.pos)
    navRef.current.targetYaw = wp.yaw
    navRef.current.targetPitch = wp.pitch
    setActiveWaypoint(wp.id)
    setHasEntered(wp.id !== 'exterior' && wp.id !== 'terrace')
  }

  const stepCamera = (forwardDelta: number) => {
    const fx = -Math.sin(navRef.current.targetYaw) * forwardDelta
    const fz = -Math.cos(navRef.current.targetYaw) * forwardDelta
    const nextX = THREE.MathUtils.clamp(navRef.current.targetPos.x + fx, -8.0, 6.0)
    const nextZ = THREE.MathUtils.clamp(navRef.current.targetPos.z + fz, -14.5, 16.0)
    navRef.current.targetPos.set(nextX, navRef.current.targetPos.y, nextZ)
    setHasEntered(nextZ < 6.0 && nextZ > -11.5)
  }

  const replayEntrance = () => {
    const ext = WAYPOINTS[0]
    const foyer = WAYPOINTS[1]
    navRef.current.currentPos.set(...ext.pos)
    navRef.current.yaw = ext.yaw
    navRef.current.pitch = ext.pitch
    navRef.current.targetPos.set(0.2, 2.0, 6.0)
    navRef.current.targetYaw = 0.08
    navRef.current.targetPitch = -0.05
    setActiveWaypoint('exterior')
    window.setTimeout(() => {
      navRef.current.targetPos.set(...foyer.pos)
      navRef.current.targetYaw = foyer.yaw
      navRef.current.targetPitch = foyer.pitch
      setActiveWaypoint(foyer.id)
      setHasEntered(true)
    }, 650)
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

  // WebGL 3D Architectural Scene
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

    const w0 = container.clientWidth || 800
    const h0 = container.clientHeight || 500
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(w0, h0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = lighting === 'day' ? 1.12 : 0.95
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const isDay = lighting === 'day'
    const scene = new THREE.Scene()

    // Track textures for clean disposal
    const textures: THREE.Texture[] = []
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t)
      return t
    }

    // Sky Dome + lightweight Equirectangular Reflection Map (instant startup, zero shader stall)
    const skyTex = trackTex(createSkyDomeTexture(isDay))
    skyTex.mapping = THREE.EquirectangularReflectionMapping
    scene.environment = skyTex
    const skyGeo = new THREE.SphereGeometry(58, 24, 16)
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    scene.add(new THREE.Mesh(skyGeo, skyMat))
    scene.fog = new THREE.Fog(isDay ? 0xd9d4ca : 0x10141d, 26, 62)

    const camera = new THREE.PerspectiveCamera(58, w0 / h0, 0.12, 100)

    // Balanced Low Ambient + Focused Shadow-Casting Sunlight
    const ambient = new THREE.AmbientLight(isDay ? 0xfff5e6 : 0x6f85ad, isDay ? 0.34 : 0.16)
    scene.add(ambient)

    const hemi = new THREE.HemisphereLight(
      isDay ? 0xfff8ef : 0x3b4e70,
      isDay ? 0x9b8c79 : 0x161412,
      isDay ? 0.42 : 0.22
    )
    scene.add(hemi)

    const sun = new THREE.DirectionalLight(isDay ? 0xfff0d4 : 0x6d89bd, isDay ? 2.4 : 0.45)
    sun.position.set(-14, 15, 9)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.near = 2
    sun.shadow.camera.far = 42
    sun.shadow.camera.left = -16
    sun.shadow.camera.right = 16
    sun.shadow.camera.top = 16
    sun.shadow.camera.bottom = -16
    sun.shadow.bias = -0.0006
    scene.add(sun)

    // Warm Interior Architectural Downlights & Pendants
    const interiorLights: Array<[number, number, number, number]> = [
      [0.6, 3.85, 3.6, isDay ? 1.6 : 4.2],
      [-0.8, 3.85, -1.6, isDay ? 1.8 : 4.6],
      [3.4, 2.5, -2.0, isDay ? 1.5 : 4.0],
      [0.2, 3.6, -7.8, isDay ? 1.4 : 3.8],
      [-0.2, 3.6, 7.6, isDay ? 1.1 : 3.6],
    ]
    interiorLights.forEach(([lx, ly, lz, intensity]) => {
      const pt = new THREE.PointLight(0xffdcb0, intensity, 13, 1.5)
      pt.position.set(lx, ly, lz)
      scene.add(pt)
    })

    // Procedural PBR Textures & Materials
    const marbleTex = trackTex(createMarbleTileTexture(palette.floorBaseCss, palette.floorVeinCss))
    const woodTex = trackTex(createWoodPlankTexture(palette.woodBaseCss, palette.woodGrainCss))
    const plasterTex = trackTex(createPlasterTexture(palette.wallCss))
    const waterBump = trackTex(createWaterBumpTexture())
    const artTex = trackTex(createArtworkTexture(palette.accentCss))

    const wallMat = new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.35,
    })
    const floorMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.16,
      metalness: 0.08,
      envMapIntensity: 1.15,
    })
    const timberMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodTex,
      bumpScale: 0.015,
      roughness: 0.5,
      metalness: 0.04,
      envMapIntensity: 0.55,
    })
    const stoneMat = new THREE.MeshStandardMaterial({
      color: palette.stoneHex,
      roughness: 0.85,
      metalness: 0.05,
    })
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1a1c1f,
      roughness: 0.28,
      metalness: 0.82,
      envMapIntensity: 1.2,
    })
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xc28a53,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.4,
    })
    const coralMat = new THREE.MeshStandardMaterial({ color: 0xee6338, roughness: 0.45 })
    const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x0f9d7a, roughness: 0.72 })
    const fabricMat = new THREE.MeshStandardMaterial({
      color: palette.fabricHex,
      roughness: 0.92,
      metalness: 0.02,
    })
    const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xfbf9f5, roughness: 0.88 })
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: 0xffd18c,
      emissiveIntensity: isDay ? 1.1 : 3.0,
    })
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xcce8f0,
      transparent: true,
      opacity: 0.19,
      roughness: 0.08,
      metalness: 0.25,
      envMapIntensity: 1.4,
    })
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2a6948, roughness: 0.8 })
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4d6b47, roughness: 0.95 })
    const waterMat = new THREE.MeshStandardMaterial({
      color: palette.waterHex,
      bumpMap: waterBump,
      bumpScale: 0.04,
      roughness: 0.08,
      metalness: 0.35,
      envMapIntensity: 1.6,
    })

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      castShadow = true,
      receiveShadow = true
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
      mesh.position.set(x, y, z)
      mesh.castShadow = castShadow
      mesh.receiveShadow = receiveShadow
      scene.add(mesh)
      return mesh
    }

    const addPalmTree = (px: number, py: number, pz: number, scale = 1) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 3.6 * scale, 10),
        timberMat
      )
      trunk.position.set(px, py + 1.8 * scale, pz)
      trunk.castShadow = true
      scene.add(trunk)
      // Layered tropical palm fronds
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45 * scale, 2.0 * scale, 5), foliageMat)
        const ang = (f / 6) * Math.PI * 2
        frond.position.set(
          px + Math.cos(ang) * 0.75 * scale,
          py + 3.55 * scale,
          pz + Math.sin(ang) * 0.75 * scale
        )
        frond.rotation.z = -Math.cos(ang) * 1.05
        frond.rotation.x = Math.sin(ang) * 1.05
        frond.castShadow = true
        scene.add(frond)
      }
    }

    // 1. Exterior Grounds, Stone Motor Court, Lawns, Courtyard Boundary Wall & Infinity Pool
    addBox(56, 0.3, 56, 0, -0.15, 0, lawnMat, false, true)
    addBox(22, 0.14, 14, 0, 0.04, 12.2, stoneMat, false, true) // Paved motor court
    addBox(3.6, 0.18, 9.5, 0, 0.09, 10.8, floorMat, false, true) // Polished travertine approach runner

    // Architectural Compound Perimeter Wall with Uplights
    addBox(28, 2.1, 0.35, 0, 1.05, -21, wallMat, true, true)
    addBox(0.35, 2.1, 40, -14, 1.05, -1, wallMat, true, true)
    addBox(0.35, 2.1, 40, 14, 1.05, -1, wallMat, true, true)

    // Left Infinity Pool Water + Coping + Timber Sun Deck
    addBox(7.2, 0.14, 16.5, -10.0, 0.06, -3.4, waterMat, false, true)
    addBox(0.45, 0.24, 17.0, -6.2, 0.12, -3.4, stoneMat, true, true)
    addBox(3.5, 0.16, 17.5, -7.2, 0.08, -3.4, timberMat, false, true) // Timber pool deck
    // Outdoor Pool Loungers
    ;[-2.2, -5.0].forEach((lz) => {
      addBox(0.95, 0.22, 2.1, -7.6, 0.28, lz, timberMat, true, true)
      addBox(0.82, 0.1, 1.95, -7.6, 0.42, lz, fabricMat, true, true)
      addBox(0.82, 0.35, 0.45, -7.6, 0.56, lz - 0.68, fabricMat, true, true)
    })

    // Planters & Palm Trees framing facade and pool
    ;[-3.2, 3.2].forEach((px) => {
      addBox(1.5, 0.65, 1.5, px, 0.33, 8.4, stoneMat, true, true)
      addPalmTree(px, 0.62, 8.4, 0.92)
    })
    addPalmTree(-11.8, 0.0, -9.5, 1.2)
    addPalmTree(8.6, 0.0, 5.5, 1.1)

    // 2. Two-Story Exterior Architecture (Raised Podium, Slabs, Upper Mezzanine, Soffits & Portal)
    addBox(12.2, 0.28, 18.6, 0, 0.14, -2.6, floorMat, false, true) // Ground interior travertine slab
    addBox(12.8, 0.4, 19.6, 0, 4.35, -2.3, ceilingMat, true, true) // Main Roof Cantilever Slab
    // Second-Floor Cantilevered Penthouse Pavilion Accent (gives rich 3D 2-story silhouette outside!)
    addBox(9.8, 2.75, 11.2, 0.8, 5.9, -4.5, wallMat, true, true)
    addBox(10.8, 0.35, 12.6, 0.5, 7.38, -4.2, darkMetalMat, true, true)
    addBox(8.6, 2.2, 0.08, 0.8, 5.8, 1.12, glassMat, false, false) // Upper level glass balustrade/window
    addBox(10.6, 0.1, 0.14, 0.5, 7.18, 1.85, ledMat, false, false) // Upper cantilever soffit LED

    // Grand Entrance Cantilever Canopy + Warm Teak Under-Soffit
    addBox(11.4, 0.42, 4.2, 0, 4.18, 7.8, wallMat, true, true)
    addBox(10.8, 0.08, 3.6, 0, 3.94, 7.7, timberMat, false, true)
    addBox(7.2, 0.05, 0.14, 0, 3.9, 9.2, ledMat, false, false)

    // Front Wing Walls & Perforated Brise-Soleil Fins (Portal Opening x = -1.75..+1.75)
    addBox(4.3, 4.1, 0.38, -3.9, 2.15, 6.4, wallMat, true, true)
    addBox(4.3, 4.1, 0.38, 3.9, 2.15, 6.4, wallMat, true, true)
    addBox(3.7, 1.05, 0.38, 0, 3.7, 6.4, timberMat, true, true)

    for (let i = 0; i < 6; i++) {
      addBox(0.08, 3.9, 0.48, -5.4 + i * 0.5, 2.1, 6.8, darkMetalMat, true, true)
      addBox(0.08, 3.9, 0.48, 2.8 + i * 0.5, 2.1, 6.8, darkMetalMat, true, true)
    }

    // Open Pivot Portal Glass Door
    addBox(0.14, 3.15, 0.24, -1.72, 1.7, 6.4, darkMetalMat, true, true)
    addBox(0.14, 3.15, 0.24, 1.72, 1.7, 6.4, darkMetalMat, true, true)
    const leftDoor = addBox(1.3, 3.05, 0.06, -1.35, 1.68, 5.65, glassMat, false, false)
    leftDoor.rotation.y = 0.92
    addBox(0.1, 1.05, 0.06, -1.05, 1.55, 5.35, bronzeMat, true, false)

    // 3. Interior Envelope (Mullioned Pool Glass Wall + Fluted Timber Wall + Rear Balcony Deck)
    addBox(0.32, 4.2, 18.2, 5.85, 2.15, -2.6, wallMat, true, true)
    // Vertical Fluted Timber Acoustic Fins along Right Wall
    for (let i = 0; i < 16; i++) {
      addBox(0.12, 3.95, 0.16, 5.62, 2.15, 4.6 - i * 0.52, timberMat, true, true)
    }

    // Left Window Wall with Structural Steel Mullions casting crisp 3D shadows across marble floor!
    for (let z = 5.5; z >= -11.5; z -= 3.4) {
      addBox(0.28, 4.15, 0.28, -5.8, 2.15, z, darkMetalMat, true, true)
    }
    addBox(0.06, 3.95, 17.6, -5.8, 2.15, -2.8, glassMat, false, false)

    // Rear Panoramic Glass Sliders + Deep Balcony Deck
    addBox(0.24, 4.15, 0.24, -2.8, 2.15, -11.6, darkMetalMat, true, true)
    addBox(0.24, 4.15, 0.24, 2.8, 2.15, -11.6, darkMetalMat, true, true)
    addBox(11.6, 3.95, 0.06, 0, 2.15, -11.6, glassMat, false, false)
    addBox(12.2, 0.2, 3.8, 0, 0.1, -13.5, timberMat, true, true)
    addBox(12.0, 1.05, 0.05, 0, 0.72, -15.3, glassMat, false, false)
    addBox(12.0, 0.06, 0.08, 0, 1.25, -15.3, darkMetalMat, true, true)

    // Recessed Ceiling Beam Coffers + LED Strips
    addBox(0.24, 0.2, 15.0, -3.3, 4.1, -2.5, ceilingMat, true, true)
    addBox(0.24, 0.2, 15.0, 3.3, 4.1, -2.5, ceilingMat, true, true)
    addBox(0.08, 0.04, 14.5, -3.3, 4.02, -2.5, ledMat, false, false)
    addBox(0.08, 0.04, 14.5, 3.3, 4.02, -2.5, ledMat, false, false)

    // 4. Grand Foyer: Floating Oak Staircase + Framed Nigerian Art + Sculpted Vessel
    for (let s = 0; s < 9; s++) {
      addBox(1.55, 0.12, 0.44, -4.55, 0.45 + s * 0.42, 4.8 - s * 0.56, timberMat, true, true)
    }
    addBox(0.05, 1.15, 4.8, -3.75, 2.25, 2.6, glassMat, false, false)

    // Console + Sculptural Coral Vessel + Framed Art in Foyer
    addBox(0.65, 0.82, 2.2, 5.1, 0.68, 3.2, stoneMat, true, true)
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.52, 18), coralMat)
    vase.position.set(5.1, 1.35, 3.2)
    vase.castShadow = true
    scene.add(vase)

    // Framed Canvas Painting on Lounge/Foyer Right Wall
    addBox(0.06, 1.75, 1.35, 5.52, 2.2, 3.2, darkMetalMat, true, true)
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.6),
      new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.65 })
    )
    artMesh.rotation.y = -Math.PI / 2
    artMesh.position.set(5.48, 2.2, 3.2)
    scene.add(artMesh)

    // 5. Layered Living Lounge Furniture (Multi-Cushion L-Sofa, Glass/Marble Coffee Table, Books, Plant)
    addBox(4.4, 0.03, 3.5, -1.4, 0.29, -2.0, new THREE.MeshStandardMaterial({ color: 0xd3ccc0, roughness: 0.96 }), false, true)
    // Metallic sofa legs + sculpted seat/back cushions
    addBox(3.1, 0.1, 1.05, -1.35, 0.36, -3.2, darkMetalMat, true, true)
    addBox(3.05, 0.34, 1.02, -1.35, 0.58, -3.2, fabricMat, true, true)
    addBox(3.05, 0.56, 0.24, -1.35, 0.92, -3.6, fabricMat, true, true)
    addBox(1.05, 0.34, 2.25, -2.6, 0.58, -2.0, fabricMat, true, true)
    addBox(0.24, 0.56, 2.25, -3.0, 0.92, -2.0, fabricMat, true, true)
    // Accent Coral & Emerald Pillows
    addBox(0.42, 0.38, 0.16, -0.5, 0.88, -3.4, coralMat, true, true)
    addBox(0.42, 0.38, 0.16, -2.1, 0.88, -3.4, emeraldMat, true, true)
    addBox(0.16, 0.38, 0.42, -2.8, 0.88, -1.3, coralMat, true, true)

    // Two-Tier Marble & Glass Coffee Table + Art Books
    addBox(1.5, 0.28, 0.95, -1.1, 0.44, -1.65, stoneMat, true, true)
    addBox(1.58, 0.04, 1.02, -1.1, 0.61, -1.65, glassMat, true, true)
    addBox(0.36, 0.06, 0.28, -1.3, 0.66, -1.65, coralMat, true, true)
    addBox(0.32, 0.05, 0.25, -1.3, 0.71, -1.65, darkMetalMat, true, true)

    // Accent Lounge Chair
    addBox(0.88, 0.12, 0.82, 0.75, 0.38, -1.65, timberMat, true, true)
    addBox(0.84, 0.28, 0.78, 0.75, 0.58, -1.65, fabricMat, true, true)
    addBox(0.84, 0.45, 0.18, 0.75, 0.86, -1.96, fabricMat, true, true)

    // Sculptural Arc Floor Lamp
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.1, 10), bronzeMat)
    lampStem.position.set(-3.3, 1.35, -3.4)
    lampStem.castShadow = true
    scene.add(lampStem)
    const lampShade = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), ledMat)
    lampShade.position.set(-2.95, 2.38, -3.15)
    scene.add(lampShade)

    // Indoor Fiddle-Leaf Fig Planter beside Pool Glass
    addBox(0.55, 0.55, 0.55, -5.0, 0.56, 2.2, stoneMat, true, true)
    const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.4, 8), timberMat)
    plantStem.position.set(-5.0, 1.45, 2.2)
    scene.add(plantStem)
    const plantCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), foliageMat)
    plantCrown.position.set(-5.0, 2.25, 2.2)
    plantCrown.castShadow = true
    scene.add(plantCrown)

    // 6. Kitchen & Culinary Island (Waterfall Marble, Cabinetry, Pendants & Barstools)
    addBox(1.15, 0.94, 3.4, 3.4, 0.74, -2.0, ceilingMat, true, true)
    addBox(1.28, 0.08, 3.55, 3.4, 1.24, -2.0, floorMat, true, true)
    addBox(0.75, 3.7, 4.6, 5.35, 2.1, -2.0, darkMetalMat, true, true)
    addBox(0.06, 1.15, 3.7, 4.95, 1.85, -2.0, ledMat, false, false)

    // 3 Counter Stools + Bronze Pendant Globes
    ;[-2.95, -2.0, -1.05].forEach((kz) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 8), darkMetalMat)
      cord.position.set(3.4, 3.52, kz)
      scene.add(cord)
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.26, 20), bronzeMat)
      shade.position.set(3.4, 2.7, kz)
      shade.castShadow = true
      scene.add(shade)
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), ledMat)
      bulb.position.set(3.4, 2.55, kz)
      scene.add(bulb)

      // Counter Stool
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.72, 12), darkMetalMat)
      leg.position.set(2.55, 0.62, kz)
      leg.castShadow = true
      scene.add(leg)
      addBox(0.42, 0.09, 0.42, 2.55, 1.0, kz, timberMat, true, true)
    })

    // 7. Architectural Partition + Primary Suite Zone (z = -5.4 to -11.2)
    addBox(5.2, 4.1, 0.24, 3.25, 2.15, -5.2, wallMat, true, true)
    addBox(2.2, 4.1, 0.24, -4.7, 2.15, -5.2, stoneMat, true, true)

    addBox(2.5, 0.36, 2.6, 0.2, 0.46, -8.8, timberMat, true, true)
    addBox(2.05, 0.28, 2.25, 0.2, 0.76, -8.8, ceilingMat, true, true)
    addBox(3.1, 1.65, 0.16, 0.2, 1.25, -10.1, fabricMat, true, true)
    addBox(0.85, 0.45, 0.48, 0.65, 0.96, -9.55, coralMat, true, true)
    addBox(0.85, 0.45, 0.48, -0.25, 0.96, -9.55, coralMat, true, true)
    ;[-1.4, 1.8].forEach((nx) => {
      addBox(0.54, 0.5, 0.5, nx, 0.52, -9.75, timberMat, true, true)
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), ledMat)
      lamp.position.set(nx, 0.92, -9.75)
      scene.add(lamp)
    })

    // Pointer, Wheel & Keyboard Events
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
      nav.targetPitch = THREE.MathUtils.clamp(nav.targetPitch + dy * 0.0042, -0.68, 0.68)
    }

    const onPointerUp = (e: PointerEvent) => {
      nav.dragging = false
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId)
      }
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      stepCamera(e.deltaY < 0 ? 1.15 : -1.15)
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
      // Animate subtle infinity pool shimmer
      waterBump.offset.y += 0.0007
      waterBump.offset.x += 0.00025

      if (nav.keys.has('w') || nav.keys.has('arrowup')) {
        const fx = -Math.sin(nav.targetYaw) * 0.1
        const fz = -Math.cos(nav.targetYaw) * 0.1
        nav.targetPos.x = THREE.MathUtils.clamp(nav.targetPos.x + fx, -8.0, 6.0)
        nav.targetPos.z = THREE.MathUtils.clamp(nav.targetPos.z + fz, -14.5, 16.0)
      }
      if (nav.keys.has('s') || nav.keys.has('arrowdown')) {
        const bx = Math.sin(nav.targetYaw) * 0.1
        const bz = Math.cos(nav.targetYaw) * 0.1
        nav.targetPos.x = THREE.MathUtils.clamp(nav.targetPos.x + bx, -8.0, 6.0)
        nav.targetPos.z = THREE.MathUtils.clamp(nav.targetPos.z + bz, -14.5, 16.0)
      }
      if (nav.keys.has('a') || nav.keys.has('arrowleft')) {
        nav.targetYaw += 0.025
      }
      if (nav.keys.has('d') || nav.keys.has('arrowright')) {
        nav.targetYaw -= 0.025
      }

      nav.currentPos.lerp(nav.targetPos, 0.06)
      nav.yaw += (nav.targetYaw - nav.yaw) * 0.08
      nav.pitch += (nav.targetPitch - nav.pitch) * 0.08

      camera.position.copy(nav.currentPos)
      camera.quaternion.setFromEuler(new THREE.Euler(nav.pitch, nav.yaw, 0, 'YXZ'))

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
      textures.forEach((t) => t.dispose())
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
      {/* Interactive WebGL 3D Viewport */}
      <div
        ref={mountRef}
        aria-label={`Interactive 3D architectural tour inside ${property.name}`}
        className={`w-full cursor-grab active:cursor-grabbing touch-none ${
          isFullscreen ? 'h-full' : 'h-[480px] sm:h-[580px] lg:h-[640px]'
        }`}
      />

      {/* Top Minimal HUD */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/70 backdrop-blur-md border border-white/15 text-xs font-bold uppercase tracking-wider text-white">
            <Compass size={13} className="text-[var(--accent)]" />
            {currentWaypointObj.label}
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
              <RotateCcw size={13} /> <span className="hidden sm:inline">Re-Enter</span>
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
          {onExit3D && !isFullscreen && (
            <button
              type="button"
              onClick={onExit3D}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#111315] hover:bg-white/90 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <X size={13} /> Exit 3D View
            </button>
          )}
        </div>
      </div>

      {/* Bottom Waypoint & Step Navigation Bar */}
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/92 via-black/75 to-transparent p-3 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs text-white/85">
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
