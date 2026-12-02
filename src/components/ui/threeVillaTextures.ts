import * as THREE from 'three'

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('2D canvas context unavailable')
  }
  return [canvas, ctx]
}

export function createMarbleTileTexture(baseColor: string, veinColor: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, 512, 512)

  // Soft mineral variation & delicate diagonal veins
  for (let i = 0; i < 48; i++) {
    ctx.strokeStyle = veinColor
    ctx.globalAlpha = 0.08 + (i % 4) * 0.03
    ctx.lineWidth = 0.8 + (i % 3) * 0.7
    ctx.beginPath()
    const y0 = (i * 37) % 512
    ctx.moveTo(0, y0)
    ctx.bezierCurveTo(160, y0 + ((i % 2 === 0 ? 1 : -1) * 28), 340, y0 - 24, 512, (y0 + 55) % 512)
    ctx.stroke()
  }

  // Subtle tile grout seams (2x2 slabs per repeat)
  ctx.globalAlpha = 0.22
  ctx.strokeStyle = '#9b9182'
  ctx.lineWidth = 2
  ctx.strokeRect(0, 0, 512, 512)
  ctx.beginPath()
  ctx.moveTo(256, 0)
  ctx.lineTo(256, 512)
  ctx.moveTo(0, 256)
  ctx.lineTo(512, 256)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(5, 7)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createWoodPlankTexture(baseColor: string, grainColor: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, 512, 512)

  const planks = 6
  const plankH = 512 / planks
  for (let p = 0; p < planks; p++) {
    const yStart = p * plankH
    ctx.fillStyle = p % 2 === 0 ? baseColor : grainColor
    ctx.globalAlpha = p % 2 === 0 ? 1 : 0.14
    ctx.fillRect(0, yStart, 512, plankH)

    ctx.globalAlpha = 0.2
    ctx.strokeStyle = grainColor
    ctx.lineWidth = 1.2
    for (let g = 0; g < 10; g++) {
      const yg = yStart + (g + 0.5) * (plankH / 10)
      ctx.beginPath()
      ctx.moveTo(0, yg)
      ctx.quadraticCurveTo(256, yg + (g % 2 === 0 ? 3 : -3), 512, yg)
      ctx.stroke()
    }

    ctx.globalAlpha = 0.35
    ctx.strokeStyle = '#2d1c10'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, yStart)
    ctx.lineTo(512, yStart)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createPlasterTexture(baseColor: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256)
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, 256, 256)

  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 256
    const y = (i * 139) % 256
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#9c9282'
    ctx.globalAlpha = 0.045
    ctx.fillRect(x, y, 2, 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createWaterBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)

  for (let y = 0; y < 256; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? '#b8b8b8' : '#585858'
    ctx.globalAlpha = 0.45
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= 256; x += 32) {
      ctx.lineTo(x, y + Math.sin((x + y) * 0.08) * 3.5)
    }
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 10)
  return tex
}

export function createSkyDomeTexture(isDay: boolean): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256)
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  if (isDay) {
    grad.addColorStop(0, '#4f86c6')
    grad.addColorStop(0.45, '#9ec4e5')
    grad.addColorStop(0.75, '#f2dec2')
    grad.addColorStop(1, '#d9cfc1')
  } else {
    grad.addColorStop(0, '#070b14')
    grad.addColorStop(0.55, '#131d31')
    grad.addColorStop(0.82, '#282d3f')
    grad.addColorStop(1, '#12151e')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 256)

  if (isDay) {
    // Warm tropical sun glow
    const sunGrad = ctx.createRadialGradient(130, 125, 6, 130, 125, 90)
    sunGrad.addColorStop(0, 'rgba(255, 248, 224, 0.95)')
    sunGrad.addColorStop(0.4, 'rgba(255, 220, 165, 0.35)')
    sunGrad.addColorStop(1, 'rgba(255, 220, 165, 0)')
    ctx.fillStyle = sunGrad
    ctx.fillRect(0, 0, 512, 256)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createArtworkTexture(accentHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 320)
  ctx.fillStyle = '#f5f1e8'
  ctx.fillRect(0, 0, 256, 320)

  ctx.fillStyle = '#1d1c1a'
  ctx.beginPath()
  ctx.arc(128, 130, 62, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = accentHex
  ctx.fillRect(46, 185, 164, 78)

  ctx.fillStyle = '#0f9d7a'
  ctx.fillRect(72, 112, 42, 120)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
