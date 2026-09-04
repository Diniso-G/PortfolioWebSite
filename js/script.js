import * as THREE from 'three';
//import {FontLoader} from 'three/addons/loaders/FontLoader.js';
//import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';

const mouse = new THREE.Vector2(0, 0);
window.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX/innerWidth) * 2 - 1;
    mouse.y =- (e.clientY/innerHeight) * 2 + 1;
});

function setup(canvas) {
    const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    //r.setSize(canvas.clientWidth, canvas.clientHeight, false);

    const s = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, canvas.clientWidth/canvas.clientHeight, 0.1, 200);
    cam.position.z = 7;

    function resize() {
        const w = canvas.clientWidth; 
        const h = canvas.clientHeight;

        if (w === 0 || h === 0) return;

        r.setSize(w, h, false);
        cam.aspect = w/h;
        cam.updateProjectionMatrix();
    }

    window.addEventListener('resize', resize);
    resize();
    return {r, s, cam};
}

//const ast = setup(document.querySelector("#canvas"));

function createParticleSystem(canvas) {
    const astroid = setup(canvas);
    const cnt = 5000;

    const astroidPts = new Float32Array(cnt * 3);
    const astroidVel = new Float32Array(cnt);
    const phase = new Float32Array(cnt);
    const depths = new Float32Array(cnt);

    for (let i = 0; i < cnt; i++) {
        const i3 = i * 3;
        astroidPts[i3] = (Math.random() - 0.5) * 10;
        astroidPts[i3 + 1] = (Math.random() - 0.5) * 7;
        astroidPts[i3 + 2] = (Math.random() - 0.5) * 7;

        astroidVel[i] = 0.003 + Math.random() * 0.009;
        phase[i] = Math.random() * Math.PI * 2;
        depths[i] = Math.random();
    }

    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute('position', new THREE.Float32BufferAttribute(astroidPts, 3));
    const mat = new THREE.PointsMaterial({color:0xdde7ff, size: 0.045, transparent:true, opacity:0.8, depthWrite:false, sizeAttenuation:true, blending: THREE.AdditiveBlending});

    const part = new THREE.Points(pgeo, mat);

    astroid.s.add(part);

    let time = 0;
    let running = false;

    function astroidAnim() {
        time += 0.01;

        const posi = pgeo.attributes.position.array;

        for (let i = 0; i < cnt; i++){
            const i3 = i * 3;
            posi[i3] += astroidVel[i];

            posi[i3 + 1] += Math.sin(time + phase[i]) * 0.0015;
            posi[i3 + 2] += Math.cos(time + phase[i]) * 0.0008;

            if (posi[i3] > 5) {
                posi[i3] = -5;

                posi[i3 + 1] = (Math.random() - 0.5) * 7;
                posi[i3 + 2] = (Math.random() - 0.5) * 7;
            }
        }

        pgeo.attributes.position.needsUpdate = true;

        part.rotation.y += 0.00025;

        astroid.cam.position.y += (mouse.y * 0.25 - astroid.cam.position.y) * 0.02;
        astroid.cam.position.x += (mouse.x * 0.35 - astroid.cam.position.x) * 0.02;
        astroid.cam.lookAt(0, 0, 0);
        astroid.r.render(astroid.s, astroid.cam);
       //requestAnimationFrame(astroidAnim);
       if (running) {
        requestAnimationFrame(astroidAnim);
       }
    }

    return {
        start: function () {
            if (!running) {
                running = true;
                requestAnimationFrame(astroidAnim);
            }
        },
        stop: function () {
            running = false;
        }
    };
}

var spaceCanvas = document.getElementById('space-canvas');
var spaceBackground = null;

if (spaceCanvas) {
    spaceBackground = createParticleSystem(spaceCanvas);
}

document.querySelectorAll(".canvas").forEach(canvas => {
    createParticleSystem(canvas);
});

const rainCanvas = document.getElementById('canvas');
const backgroundButtons = document.querySelectorAll('.bg-toggle-btn');
function setBackgroundMode (mode) {

    backgroundButtons.forEach (button => {
        const active = button.dataset.mode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });


    if (mode === "rain") {
        rainCanvas.style.opacity = '1';

        if (spaceBackground) spaceBackground.stop();

        if (spaceCanvas) spaceCanvas.style.opacity = '0';
    } else if (mode === "space") {
        rainCanvas.style.opacity = '0';

        if (spaceCanvas) spaceCanvas.style.opacity = '1';

        if (spaceBackground) spaceBackground.start();
    }
}

backgroundButtons.forEach (button => {
    button.addEventListener('click', function (){
        const mode = button.dataset.mode;
        localStorage.setItem('backgroundMode', mode);
        setBackgroundMode(mode);
    });
});

const savedBack = localStorage.getItem('backgroundMode') || 'rain';
setBackgroundMode(savedBack);
