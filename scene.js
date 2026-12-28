import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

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
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.5;

// Post Processing
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(1080, 1920), 1.5, 0.4, 0.85);
bloomPass.threshold = 0.2;
bloomPass.strength = 0.5;
bloomPass.radius = 0.5;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0xffffff, 20);
spotLight.position.set(10, 20, 10);
scene.add(spotLight);

const blueLight = new THREE.PointLight(0x38BDF8, 10);
blueLight.position.set(-5, 5, 5);
scene.add(blueLight);

// Car Model
let car;
const loader = new GLTFLoader();
loader.load('assets/ferrari.glb', (gltf) => {
    car = gltf.scene;
    car.traverse(child => {
        if (child.isMesh) {
            child.material.envMapIntensity = 2;
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
    car.scale.setScalar(1.5);
    car.rotation.y = Math.PI / 2;
    car.position.set(-15, -1, 0);
    scene.add(car);
});

// 3D Cylinder System
const cylinderGroup = new THREE.Group();
scene.add(cylinderGroup);
cylinderGroup.visible = false;

const cylinderGeom = new THREE.CylinderGeometry(2, 2, 6, 32, 1, true);
const cylinderMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.1,
    metalness: 0.5
});
const cylinder = new THREE.Mesh(cylinderGeom, cylinderMat);
cylinderGroup.add(cylinder);

const pistonGeom = new THREE.CylinderGeometry(1.9, 1.9, 1.5, 32);
const pistonMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, metalness: 0.8, roughness: 0.2 });
const piston = new THREE.Mesh(pistonGeom, pistonMat);
cylinderGroup.add(piston);

const sparkGeom = new THREE.SphereGeometry(0.1);
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const spark = new THREE.Mesh(sparkGeom, sparkMat);
spark.position.y = 2.8;
cylinderGroup.add(spark);
spark.visible = false;

// Subtitles
const subtitles = [
    { start: 0, text: "Tu coche se mueve gracias a miles de <span class='word highlight-yellow'>EXPLOSIONES</span> por minute." },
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

// Animations Timeline
camera.position.set(0, 2, 10);

// Scene 0: Car Drive-in
tl.to(camera.position, { z: 6, duration: 3.5, ease: "power1.inOut" }, 0);
tl.to({}, {
    duration: 7,
    onUpdate: () => {
        const time = tl.time();
        if (car) {
            if (time < 3.5) {
                car.position.x = gsap.utils.interpolate(-15, 0, time / 3.5);
                car.rotation.y = Math.PI / 2 + Math.sin(time * 2) * 0.05;
            } else if (time < 7) {
                car.scale.setScalar(1.5 + (time - 3.5) * 2);
                car.position.z = (time - 3.5) * 5;
                car.position.y = -1 - (time - 3.5) * 2;
                car.rotation.y += 0.01;
            } else {
                car.visible = false;
            }
        }
    }
}, 0);

// Scene 2-5: 3D Cylinder
tl.set({}, { onComplete: () => { cylinderGroup.visible = true; car && (car.visible = false); }}, 7);
tl.to(camera.position, { x: 0, y: 0, z: 12, duration: 1 }, 7);

// Admisión
tl.set("#scene-card", { display: "block", innerHTML: "1. ADMISIÓN" }, 7.0);
tl.to(piston.position, { y: -2, duration: 3, ease: "power1.inOut" }, 7.5);

// Compresión
tl.set("#scene-card", { innerHTML: "2. COMPRESIÓN" }, 13.0);
tl.to(piston.position, { y: 2, duration: 4, ease: "power1.inOut" }, 13.5);

// Explosión
tl.set("#scene-card", { innerHTML: "3. EXPLOSIÓN", borderColor: "#EF4444", color: "#EF4444" }, 19.0);
tl.to(spark, { visible: true, duration: 0.1 }, 19.5);
tl.to(bloomPass, { strength: 4, radius: 1, duration: 0.1 }, 19.5);
tl.to(piston.position, { y: -2.5, duration: 0.5, ease: "bounce.out" }, 19.6);
tl.to(bloomPass, { strength: 0.5, radius: 0.5, duration: 1 }, 20.0);
tl.to(spark, { visible: false, duration: 0.1 }, 20.0);

// Escape
tl.set("#scene-card", { innerHTML: "4. ESCAPE", borderColor: "#38BDF8", color: "#38BDF8" }, 26.0);
tl.to(piston.position, { y: 2, duration: 3, ease: "power1.inOut" }, 27.0);

// Return
tl.set({}, { onComplete: () => { cylinderGroup.visible = false; car && (car.visible = true); }}, 32);
tl.to(camera.position, { x: 0, y: 2, z: 6, duration: 1 }, 32);
tl.to({}, {
    duration: 16,
    onUpdate: () => {
        if (car && tl.time() >= 32) {
            car.visible = true;
            car.position.set(0, -1, 0);
            car.scale.setScalar(1.5);
            car.rotation.y += 0.05;
        }
    }
}, 32);

// UI elements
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

// Loop
function animate() {
    requestAnimationFrame(animate);
    composer.render();
}
animate();
