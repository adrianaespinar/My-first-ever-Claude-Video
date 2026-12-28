import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const tl = gsap.timeline({ paused: true });
window.__timelines = { main: tl };

// Three.js Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('three-canvas'),
    antialias: true,
    alpha: true
});
renderer.setSize(1080, 1920);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0xffffff, 10);
spotLight.position.set(5, 10, 5);
spotLight.castShadow = true;
scene.add(spotLight);

const rimLight = new THREE.PointLight(0x38BDF8, 5);
rimLight.position.set(-5, 2, -5);
scene.add(rimLight);

// Car Model
let car;
const loader = new GLTFLoader();
loader.load('assets/ferrari.glb', (gltf) => {
    car = gltf.scene;
    car.scale.set(1.5, 1.5, 1.5);
    car.rotation.y = Math.PI / 2;
    car.position.y = -1;
    scene.add(car);

    // Initial hidden state
    car.position.x = -10;
});

// Deterministic random
let _seed = 123;
function seededRandom() {
    _seed = (_seed * 16807) % 2147483647;
    return (_seed - 1) / 2147483646;
}

// Subtitles data
const subtitles = [
    { start: 0, text: "Tu coche se mueve gracias a miles de <span class='word highlight-yellow'>EXPLOSIONES</span> por minuto." },
    { start: 3.5, text: "Todo ocurre en un <span class='word highlight-green'>CICLO</span> perfecto de cuatro pasos." },
    { start: 7.0, text: "Paso uno, <span class='word highlight-green'>ADMISIÓN</span>: la válvula se abre y el pistón baja." },
    { start: 10.0, text: "Aspirando <span class='word highlight-yellow'>AIRE</span> y gasolina." },
    { start: 13.0, text: "Paso dos, <span class='word highlight-green'>COMPRESIÓN</span>: las válvulas se cierran." },
    { start: 16.0, text: "El pistón sube <span class='word highlight-yellow'>APRETANDO</span> la mezcla." },
    { start: 19.0, text: "Paso tres, <span class='word highlight-red'>EXPLOSIÓN</span>: la bujía suelta una chispa." },
    { start: 22.5, text: "A más de dos mil grados y todo <span class='word highlight-red'>ESTALLA</span>." },
    { start: 26.0, text: "Paso cuatro, <span class='word highlight-green'>ESCAPE</span>: se abre la válvula de salida." },
    { start: 29.0, text: "El pistón expulsa los <span class='word highlight-yellow'>GASES</span> quemados." },
    { start: 32.0, text: "Este ciclo se repite <span class='word highlight-green'>TRES MIL</span> veces por minuto." },
    { start: 36.0, text: "Para mover las <span class='word highlight-yellow'>RUEDAS</span> de tu vehículo." },
    { start: 40.0, text: "Comenta la palabra <span class='word highlight-green'>MOTOR</span> y te enseño..." },
    { start: 44.0, text: "...cómo funciona el <span class='word highlight-yellow'>MOTOR ELÉCTRICO</span>." }
];

subtitles.forEach((sub, i) => {
    tl.set("#subtitles", { innerHTML: sub.text }, sub.start);
    if (i < subtitles.length - 1) {
        tl.set("#subtitles", { innerHTML: "" }, subtitles[i+1].start);
    }
});

// SCENE 0: 3D Car Entry
camera.position.set(0, 2, 8);
tl.to(camera.position, { z: 5, duration: 3.5, ease: "sine.inOut" }, 0);

tl.to({}, {
    duration: 3.5,
    onUpdate: () => {
        if (car) {
            car.position.x = gsap.utils.interpolate(-10, 0, tl.progress() * (3.5 / 48)); // Rough estimation
            car.rotation.y = Math.PI / 2 + Math.sin(Date.now() * 0.001) * 0.1;
        }
    }
}, 0);

// Use a real update proxy for GSAP to Three.js
const threeProxy = { progress: 0 };
tl.to(threeProxy, {
    progress: 1,
    duration: 48,
    ease: "none",
    onUpdate: () => {
        const time = tl.time();

        if (car) {
            // SCENE 0 & 1 (0-7s)
            if (time < 7) {
                car.position.x = gsap.utils.interpolate(-10, 0, Math.min(time / 2, 1));
                car.rotation.y = Math.PI / 2 + Math.sin(time) * 0.05;
                if (time > 3.5) {
                    car.scale.setScalar(1.5 + (time - 3.5) * 0.5);
                    car.position.z = (time - 3.5) * 2;
                    car.position.y = -1 - (time - 3.5);
                }
            } else if (time >= 32) {
                // Return of car
                car.position.x = 0;
                car.position.y = -1;
                car.position.z = 0;
                car.scale.setScalar(1.5);
                car.rotation.y += 0.05;
            } else {
                // Hide car during cylinder zoom
                car.position.y = -20;
            }
        }

        renderer.render(scene, camera);
    }
}, 0);

// SCENE 1-5: Cylinder animations (Keeping existing SVG logic but improving it)
tl.to("#car-group", { opacity: 0, duration: 1 }, 3.5);
tl.to("#cylinder-group", { opacity: 1, scale: 1.5, duration: 1 }, 3.5);

// ... rest of cylinder animations from original scene.js ...
// (I will merge them carefully)

tl.set("#scene-card", { display: "block", innerHTML: "1. ADMISIÓN" }, 7.0);
tl.to("#valve-intake", { y: 40, duration: 0.5 }, 7.5);
tl.to("#piston-system", {
    y: 300,
    duration: 3,
    ease: "power1.inOut"
}, 7.5);

tl.to("#valve-intake", { y: 0, duration: 0.5 }, 12.0);
tl.set("#scene-card", { innerHTML: "2. COMPRESIÓN" }, 13.0);
tl.to("#piston-system", { y: 0, duration: 4, ease: "power1.inOut" }, 13.5);
tl.to("#cylinder-group", { x: "+=2", yoyo: true, repeat: 20, duration: 0.1 }, 15);

tl.set("#scene-card", { innerHTML: "3. EXPLOSIÓN", borderColor: "#EF4444", color: "#EF4444" }, 19.0);
tl.to("#spark", { opacity: 1, duration: 0.1, repeat: 3, yoyo: true }, 19.5);
tl.to("#explosion-flash", { opacity: 1, scale: 1.2, duration: 0.2 }, 19.6);
tl.to("#explosion-flash", { opacity: 0, duration: 0.5 }, 20.0);
tl.to("#piston-system", { y: 400, duration: 1, ease: "bounce.out" }, 19.7);

tl.set("#scene-card", { innerHTML: "4. ESCAPE", borderColor: "#38BDF8", color: "#38BDF8" }, 26.0);
tl.to("#valve-exhaust", { y: 40, duration: 0.5 }, 26.5);
tl.to("#piston-system", { y: 0, duration: 3, ease: "power1.inOut" }, 27.0);
tl.to("#valve-exhaust", { y: 0, duration: 0.5 }, 31.0);

tl.to("#cylinder-group", { opacity: 0, duration: 1 }, 32.0);
tl.set("#scene-card", { display: "none" }, 32.0);
tl.set("#rpm-container", { display: "block" }, 33.0);
tl.to("#rpm-value", {
    innerText: 3000,
    duration: 5,
    snap: { innerText: 1 },
    ease: "power2.inOut"
}, 33.0);

// CTA
tl.to("#rpm-container", { opacity: 0, duration: 0.5 }, 40.0);
tl.set("#scene-card", {
    display: "block",
    innerHTML: "",
    borderColor: "#22C55E",
    color: "#22C55E",
    fontSize: "80px",
    y: -200
}, 40.0);

const word = "MOTOR";
for(let i=0; i<=word.length; i++) {
    tl.set("#scene-card", { innerHTML: word.substring(0, i) + (i < word.length ? "_" : " ✅") }, 40.5 + i*0.4);
}

// Animation loop for Three.js
function animate() {
    requestAnimationFrame(animate);
    if (!tl.isActive()) {
        renderer.render(scene, camera);
    }
}
animate();
