const fs = require('fs');

const sceneContent = `
const tl = gsap.timeline({ paused: true });
window.__timelines = { main: tl };

// Deterministic random
let _seed = 123;
function seededRandom() {
    _seed = (_seed * 16807) % 2147483647;
    return (_seed - 1) / 2147483646;
}

// Configuration
const DURATION = 48;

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

// Helper for subtitles
subtitles.forEach((sub, i) => {
    tl.set("#subtitles", { innerHTML: sub.text }, sub.start);
    if (i < subtitles.length - 1) {
        tl.set("#subtitles", { innerHTML: "" }, subtitles[i+1].start);
    }
});

// SCENE 0: Hook (0 - 3.5s)
tl.set("#car-group", { opacity: 1 });
tl.fromTo("#car-body", { x: -1200 }, { x: 0, duration: 1.5, ease: "power2.out" }, 0);
tl.to("#xray-engine", { opacity: 1, duration: 0.5 }, 1.5);
tl.to("#spokes-front, #spokes-back", { rotation: 1080, transformOrigin: "center", duration: 3.5, ease: "none" }, 0);
tl.to("#car-body", { y: "+=10", yoyo: true, repeat: 10, duration: 0.2 }, 0);

// SCENE 1: Intro (3.5 - 7.0s)
tl.to("#car-group", { opacity: 0, scale: 2, transformOrigin: "725px 1080px", duration: 1 }, 3.5);
tl.to("#cylinder-group", { opacity: 1, scale: 1.5, duration: 1 }, 3.5);
tl.set("#stickman", { x: 800, y: 1500 }, 3.5);
tl.from("#stickman", { x: 1200, duration: 0.8 }, 3.5);

// SCENE 2: Admisión (7.0 - 13.0s)
tl.set("#scene-card", { display: "block", innerHTML: "1. ADMISIÓN" }, 7.0);
tl.to("#valve-intake", { y: 40, duration: 0.5 }, 7.5);
tl.to("#piston-system", {
    y: 300,
    duration: 3,
    ease: "power1.inOut",
    onUpdate: function() {
        const progress = this.progress();
        const angle = progress * 180;
        gsap.set("#crank-pin", {
            x: 100 * Math.sin(angle * Math.PI / 180),
            y: 450 + 100 * Math.cos(angle * Math.PI / 180) - 450
        });
    }
}, 7.5);

tl.call(() => {
    const container = document.querySelector("#particles-intake");
    for(let i=0; i<20; i++) {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        p.setAttribute("r", "5");
        p.setAttribute("fill", "#38BDF8");
        p.setAttribute("cx", "-100");
        p.setAttribute("cy", "-300");
        container.appendChild(p);
        gsap.to(p, {
            x: seededRandom() * 200 - 100,
            y: 400,
            opacity: 0,
            duration: 1 + seededRandom(),
            delay: seededRandom() * 2
        });
    }
}, null, 7.5);
tl.to("#valve-intake", { y: 0, duration: 0.5 }, 12.0);

// SCENE 3: Compresión (13.0 - 19.0s)
tl.set("#scene-card", { innerHTML: "2. COMPRESIÓN" }, 13.0);
tl.to("#piston-system", { y: 0, duration: 4, ease: "power1.inOut" }, 13.5);
tl.to("#cylinder-group", { x: "+=2", yoyo: true, repeat: 20, duration: 0.1 }, 15);
tl.to("#stickman", { scale: 1.1, duration: 0.5 }, 15);

// SCENE 4: Explosión (19.0 - 26.0s)
tl.set("#scene-card", { innerHTML: "3. EXPLOSIÓN", borderColor: "#EF4444", color: "#EF4444" }, 19.0);
tl.to("#spark", { opacity: 1, duration: 0.1, repeat: 3, yoyo: true }, 19.5);
tl.to("#explosion-flash", { opacity: 1, scale: 1.2, duration: 0.2 }, 19.6);
tl.to("#explosion-flash", { opacity: 0, duration: 0.5 }, 20.0);
tl.to("#piston-system", { y: 400, duration: 1, ease: "bounce.out" }, 19.7);
tl.to("#main-svg", { x: "+=20", yoyo: true, repeat: 10, duration: 0.05 }, 19.6);

// SCENE 5: Escape (26.0 - 32.0s)
tl.set("#scene-card", { innerHTML: "4. ESCAPE", borderColor: "#38BDF8", color: "#38BDF8" }, 26.0);
tl.to("#valve-exhaust", { y: 40, duration: 0.5 }, 26.5);
tl.to("#piston-system", { y: 0, duration: 3, ease: "power1.inOut" }, 27.0);
tl.call(() => {
    const container = document.querySelector("#particles-exhaust");
    for(let i=0; i<20; i++) {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        p.setAttribute("r", "8");
        p.setAttribute("fill", "#64748b");
        p.setAttribute("cx", "100");
        p.setAttribute("cy", "0");
        container.appendChild(p);
        gsap.to(p, {
            x: seededRandom() * 100,
            y: -400,
            opacity: 0,
            duration: 1.5,
            delay: seededRandom() * 2
        });
    }
}, null, 27.0);
tl.to("#valve-exhaust", { y: 0, duration: 0.5 }, 31.0);

// SCENE 6: Return and RPM (32.0 - 40.0s)
tl.to("#cylinder-group", { opacity: 0, duration: 1 }, 32.0);
tl.to("#car-group", { opacity: 1, scale: 1, duration: 1 }, 32.0);
tl.set("#scene-card", { display: "none" }, 32.0);
tl.set("#rpm-container", { display: "block" }, 33.0);
tl.to("#rpm-value", {
    innerText: 3000,
    duration: 5,
    snap: { innerText: 1 },
    ease: "power2.inOut"
}, 33.0);
tl.to("#spokes-front, #spokes-back", { rotation: "+=3600", transformOrigin: "center", duration: 8, ease: "power2.in" }, 32.0);

// SCENE 7: CTA (40.0 - 48.0s)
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

tl.to("#scene-card", { scale: 1.2, duration: 0.5, yoyo: true, repeat: 9 }, 43);
tl.to("#stickman", { y: "-=50", yoyo: true, repeat: 25, duration: 0.3 }, 40);

tl.to("#stick-arm-l", { rotation: -40, transformOrigin: "right top", duration: 0.5 }, 7);
tl.to("#stick-arm-r", { rotation: 40, transformOrigin: "left top", duration: 0.5 }, 7);
tl.to("#stick-head", { y: -10, duration: 0.2, yoyo: true, repeat: 10 }, 19.6);
`;

fs.writeFileSync('/workspace/scene.js', sceneContent);
console.log('scene.js created successfully');
