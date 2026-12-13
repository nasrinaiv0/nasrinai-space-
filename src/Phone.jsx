import React, { useEffect, useRef } from 'react'

function outline(THREE, width, height, radius) {
  const x = width / 2 - radius
  const y = height / 2 - radius
  const quarter = Math.PI / 2
  return new THREE.Shape()
    .absarc(x, y, radius, 0, quarter)
    .absarc(-x, y, radius, quarter, 2 * quarter)
    .absarc(-x, -y, radius, 2 * quarter, 3 * quarter)
    .absarc(x, -y, radius, 3 * quarter, 4 * quarter)
    .closePath()
}

function makePhone(THREE, texture) {
  const phone = new THREE.Group()
  const metal = new THREE.MeshPhongMaterial({ color: 0x727d8c, specular: 0xe6efff, shininess: 35 })
  const glass = new THREE.MeshPhongMaterial({ color: 0x050609, specular: 0x333742, shininess: 48 })

  function shell(shape, depth, bevel, material) {
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10,
    })
    geometry.translate(0, 0, -depth / 2)
    const mesh = new THREE.Mesh(geometry, material)
    phone.add(mesh)
    return mesh
  }

  shell(outline(THREE, 3.05, 6.38, 0.42), 0.26, 0.044, metal)
  shell(outline(THREE, 3.014, 6.34, 0.4), 0.023, 0.017, glass).position.z = 0.17
  for (const [side, y, length] of [[-1, 1.99, 0.23], [-1, 1.31, 0.46], [-1, 0.72, 0.46], [1, 1.04, 0.74]]) {
    const button = shell(outline(THREE, 0.077, length, 0.038), 0.038, 0.012, metal)
    button.position.set(side * 1.578, y, 0)
    button.rotation.y = side * Math.PI / 2
  }

  // ShapeGeometry supplies model-space coordinates for UVs. Fit the screenshot
  // to the display without stretching it or adding a cutout over the controls.
  const height = 6.2
  const width = height * 860 / 1864
  texture.colorSpace = THREE.SRGBColorSpace
  texture.repeat.set(1 / width, 1 / height)
  texture.offset.set(0.5, 0.5)
  const screen = new THREE.Mesh(
    new THREE.ShapeGeometry(outline(THREE, width, height, 0.33)),
    new THREE.MeshBasicMaterial({ map: texture }),
  )
  screen.position.z = 0.2
  phone.add(screen)
  return phone
}

function createModel(THREE, canvas, context, image) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80)
  const texture = new THREE.Texture(image)
  const phone = makePhone(THREE, texture)
  const key = new THREE.DirectionalLight(0xf6f9ff, 3.6)
  const rim = new THREE.DirectionalLight(0xb6daff, 3.1)
  key.position.set(4, 6, 2)
  rim.position.set(-6, -2, -1)
  scene.add(phone, key, rim, new THREE.AmbientLight(0xffffff, 0.7))

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    // Supersample small text even on low-DPI displays. The source is 860px wide.
    renderer.setPixelRatio(Math.min(2, 920 / width))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = Math.max(7.4, 3.7 / camera.aspect) / (2 * Math.tan(Math.PI / 12))
    camera.updateProjectionMatrix()
  }
  resize()
  return {
    resize,
    upload() { texture.needsUpdate = true },
    draw(pitch, yaw, roll) {
      phone.rotation.set(pitch, yaw, roll)
      renderer.render(scene, camera)
    },
    dispose() {
      phone.children.forEach(mesh => mesh.geometry.dispose())
      new Set(phone.children.map(mesh => mesh.material)).forEach(material => material.dispose())
      texture.dispose()
      renderer.dispose()
    },
  }
}

// Use the same damped pointer and tab timing for both renderers. The image
// remains visible and interactive while the optional WebGL module loads.
function mount(canvas, shell, image, previous) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let model, disposed = false, lost = false
  let frame = 0, previousTime = 0, pulse = 0
  let x = 0, y = 0, targetX = 0, targetY = 0
  let source = ''

  function requestDraw() {
    if (!frame && source) frame = requestAnimationFrame(draw)
  }

  function draw(time) {
    frame = 0
    const dt = Math.min(time - previousTime, 50) / 1000
    previousTime = time
    const damping = 1 - Math.exp(-11 * dt)
    x += (targetX - x) * damping
    y += (targetY - y) * damping
    const elapsed = pulse ? Math.max(0, time - pulse) : 560
    const turn = elapsed >= 560 ? 0 : Math.sin(Math.PI * elapsed / 560) ** 2
    const pitch = motion.matches ? 0 : 0.045 + y * 0.15
    const yaw = motion.matches ? 0 : -0.2 + x * 0.29 + turn * 0.31
    const roll = motion.matches ? 0 : -0.04 + x * 0.02
    if (model && !lost) {
      model.draw(pitch, yaw, roll)
      canvas.style.opacity = '1'
      shell.style.opacity = '0'
    } else {
      shell.style.transform = motion.matches ? 'none'
        : `perspective(1450px) rotateX(${pitch}rad) rotateY(${yaw}rad) rotateZ(${-roll}rad)`
      previous.style.opacity = String(Math.max(0, 1 - elapsed / 260))
      shell.style.opacity = '1'
      canvas.style.opacity = '0'
    }
    if (!motion.matches && (elapsed < 560 || Math.abs(x - targetX) + Math.abs(y - targetY) > 0.001)) requestDraw()
  }
  function move(event) {
    if (motion.matches || event.pointerType === 'touch') return
    const bounds = canvas.getBoundingClientRect()
    targetX = 2 * (event.clientX - bounds.left) / bounds.width - 1
    targetY = 2 * (event.clientY - bounds.top) / bounds.height - 1
    requestDraw()
  }
  function reset() {
    targetX = targetY = 0
    if (motion.matches) x = y = pulse = 0
    requestDraw()
  }
  function upload() {
    if (source === image.currentSrc) return
    pulse = source && !motion.matches ? performance.now() : 0
    if (pulse && (!model || lost)) {
      // Keep the last loaded screen above the new one just for the dissolve.
      previous.src = source
      previous.style.opacity = '1'
    }
    source = image.currentSrc
    model?.upload()
    requestDraw()
  }
  function lose() {
    lost = true
    pulse = 0
    requestDraw()
  }
  function resize() {
    model?.resize()
    requestDraw()
  }
  function restore() {
    lost = false
    resize()
  }

  async function enhance() {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true })
    if (!context) return
    const info = context.getExtension('WEBGL_debug_renderer_info')
    if (info && /swiftshader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))) return
    const {
      Shape, Group, Mesh, MeshPhongMaterial, MeshBasicMaterial, ShapeGeometry,
      ExtrudeGeometry, SRGBColorSpace, WebGLRenderer, Scene, PerspectiveCamera,
      Texture, DirectionalLight, AmbientLight,
    } = await import('three')
    if (disposed) return
    model = createModel({
      Shape, Group, Mesh, MeshPhongMaterial, MeshBasicMaterial, ShapeGeometry,
      ExtrudeGeometry, SRGBColorSpace, WebGLRenderer, Scene, PerspectiveCamera,
      Texture, DirectionalLight, AmbientLight,
    }, canvas, context, image)
    if (source) model.upload()
    requestDraw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', reset)
  canvas.addEventListener('webglcontextlost', lose)
  canvas.addEventListener('webglcontextrestored', restore)
  motion.addEventListener('change', reset)
  image.addEventListener('load', upload)
  if (image.complete && image.naturalWidth) upload()
  enhance().catch(() => { /* Keep the CSS phone if WebGL cannot initialize. */ })
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    canvas.removeEventListener('pointermove', move)
    canvas.removeEventListener('pointerleave', reset)
    canvas.removeEventListener('webglcontextlost', lose)
    canvas.removeEventListener('webglcontextrestored', restore)
    motion.removeEventListener('change', reset)
    image.removeEventListener('load', upload)
    model?.dispose()
  }
}

export default function Phone({ screen }) {
  const image = useRef(null)
  const previous = useRef(null)
  const shell = useRef(null)
  const canvas = useRef(null)
  useEffect(() => mount(canvas.current, shell.current, image.current, previous.current), [])

  const description = screen.includes('wallet') ? 'Wallet with cards and accounts'
    : screen.includes('budget') ? 'Savings goals, budgets and renewals' : 'Transaction history and spending breakdown'
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', display: 'grid', placeItems: 'center' }}>
      <div ref={shell} style={{
        position: 'absolute', height: '88%', aspectRatio: '0.49', boxSizing: 'border-box',
        padding: '2.9% 3.8% 2.9% 2.9%', borderRadius: '14% / 6.9%',
        background: 'linear-gradient(157deg, #edf4ff, #343d4a 18%, #9aa6b5 40%, #222a36 68%, #8194a9)',
      }}>
        <div style={{
          position: 'relative', height: '100%', width: '100%', borderRadius: '11.5% / 5.3%',
          overflow: 'hidden', background: '#06080b', boxShadow: '0 0 0 5px #06080b, 0 0 0 6px #20262e',
        }}>
          <img ref={image} src={screen} alt={`MOVO · ${description}`} style={{ width: '100%', height: '100%' }} />
          <img ref={previous} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0 }} />
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0 }} />
    </div>
  )
}
