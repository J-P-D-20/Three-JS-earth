import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

/**
 * Base
 */
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x000000)

//texture
const textureLoader = new THREE.TextureLoader()
const earthTexture = textureLoader.load('https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg')
const moonTexture = textureLoader.load('textures/moon.jpg')
const moonGlowTexture = textureLoader.load('textures/glow.png')

//sun light
const sunlight = new THREE.PointLight(0xffffff, 2)
scene.add(sunlight)

//sun object
const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffff00 })
)
scene.add(sun)

//earth object
const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTexture })
)
scene.add(earth)

//moon object
const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 32, 32),

    new THREE.MeshStandardMaterial({
        map: moonTexture,
        emissive: 0xffffff,
        emissiveIntensity: 0.2
    })
)
scene.add(moon)

//moon light
const moonLight = new THREE.PointLight(0xffffff, 0.6, 20)
moon.add(moonLight)

// Moon glow 
const moonGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
        map: moonGlowTexture,
        color: 0xccccff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        opacity: 0.6
    })
)
moonGlow.scale.set(1.5, 1.5, 1)
moon.add(moonGlow)

//stars object
const starsGeometry = new THREE.SphereGeometry(1, 64, 64)
const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.01
})

//randomly generated stars

for (let i = 0; i < 1000; i++) {
    const star = new THREE.Mesh(starsGeometry, starMaterial)
    star.position.x = (Math.random() - 0.5) * 400
    star.position.y = (Math.random() - 0.5) * 400
    star.position.z = (Math.random() - 0.5) * 400
    const scale = Math.random() * 0.10
    star.scale.set(scale, scale, scale)
    scene.add(star)
}

//camera 
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500)
camera.position.set(0, 5, 15)
scene.add(camera)

//controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

//renderer
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

//GUI
const gui = new dat.GUI()
const settings = {
    sunIntensity: 2,
    earthRotationSpeed: 0.2,
    moonGlow: 0.6
}
gui.add(settings, 'sunIntensity', 0, 5, 0.1).name('Sun Brightness')
gui.add(settings, 'earthRotationSpeed', 0.01, 1, 0.01).name('Rotation Speed')
gui.add(settings, 'moonGlow', 0, 2, 0.1).name('Moon Glow')

//animation
const clock = new THREE.Clock()

function animate() {
    const elapsedTime = clock.getElapsedTime()

   //Earth's orbit around the sun
    const earthOrbitRadius = 10
    const earthOrbitSpeed = 0.1
    const earthX = Math.cos(elapsedTime * earthOrbitSpeed) * earthOrbitRadius
    const earthZ = Math.sin(elapsedTime * earthOrbitSpeed) * earthOrbitRadius
    earth.position.set(earthX, 0, earthZ)

    //Moon's orbit around the earth
    const moonDistance = 2
    const moonSpeed = 0.8
    moon.position.x = earth.position.x + Math.cos(elapsedTime * moonSpeed) * moonDistance
    moon.position.z = earth.position.z + Math.sin(elapsedTime * moonSpeed) * moonDistance

    //Earth's rotation
    earth.rotation.y += 0.01 * settings.earthRotationSpeed

    //GUI updates 
    sunlight.intensity = settings.sunIntensity
    moonGlow.material.opacity = settings.moonGlow

    controls.update()
    renderer.render(scene, camera)
    requestAnimationFrame(animate)
}

animate()
