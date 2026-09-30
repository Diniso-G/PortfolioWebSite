import * as THREE from 'three';
import {Water} from 'three/addons/objects/Water.js';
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

function createTidepool(canvas) {
    const tide = setup(canvas);

    tide.cam.position.set(0, 3.2, 7);
    tide.cam.lookAt(0, 0, 0);

    /*function resizeTidepool() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        if (!width || !height) return;
        tide.r.setSize(width, height, false);
        tide.cam.aspect = width / height;
        tide.cam.updateProjectionMatrix();
    }
    resizeTidepool();
    window.addEventListener('resize', resizeTidepool);*/

    tide.s.add(new THREE.AmbientLight(0x8fa8c9, 0.5));
    const sunDirection = new THREE.Vector3(-1, 0.6, 0.8).normalize();
    const sunLight = new THREE.DirectionalLight(0xffe9c7, 1.1);
    sunLight.position.copy(sunDirection).multiplyScalar(10);
    tide.s.add(sunLight);

    const waterGeometry = new THREE.PlaneGeometry(80, 80);
    const waterNormals = new THREE.TextureLoader().load('https://cdn.jsdelivr.net/gh/mrdoob/three.js@r180/examples/textures/waternormals.jpg', 
        (texture) => {
            texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    });

    const water = new Water(waterGeometry, {
        textureWidth: 512, 
        textureHeight: 512, 
        waterNormals, sunDirection, 
        sunColor: 0x222222, 
        waterColor: 0x000000, 
        distortionScale: 3.8, fog: false,
    });
    water.material.transparent = true;
    water.material.opacity = 0.65;
    water.rotation.x = -Math.PI / 2;
    tide.s.add(water);
/*//remove the rocks
    const rockMaterial = new THREE.MeshStandardMaterial({color: 0x4a4038, roughness: 0.95});
    const rockLayout = [
        {x: -1.6, z: -0.8, scale: 0.55, y: -0.05},
        {x: 1.3, z: -1.4, scale: 0.4, y: -0.1},
        {x: 0.4, z: 1.1, scale: 0.32, y: -0.12},
        {x: -0.9, z: 1.6, scale: 0.5, y: -0.08},
    ];
    rockLayout.forEach((r) => {
        const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(r.scale, 0), rockMaterial);
        rock.position.set(r.x, r.y, r.z);
        rock.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        tide.s.add(rock);
    });*/

    let running = false;
    const waveSpeed = 1 / 60;

    function tidepoolAnim() {
        water.material.uniforms['time'].value += waveSpeed;

        tide.cam.position.x += (mouse.x * 1.0 - tide.cam.position.x) * 0.015;
        tide.cam.position.y += (3.2 + mouse.y * 0.4 - tide.cam.position.y) * 0.015;
        tide.cam.lookAt(0, 0, 0);

        tide.r.render(tide.s, tide.cam);
        if ( running) requestAnimationFrame(tidepoolAnim);
    }

    return {
        start: function () {
            if (!running) {
                running = true;
                requestAnimationFrame(tidepoolAnim);
            }
        },
        stop: function () {
            running = false;
        },
    };
}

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
var spaceBackground = spaceCanvas ? createParticleSystem(spaceCanvas) : null;

var tidepoolCanvas = document.getElementById('tidepool-canvas');
var tidepoolBackground = tidepoolCanvas ? createTidepool(tidepoolCanvas) : null;
/*
if (spaceCanvas) {
    spaceBackground = createParticleSystem(spaceCanvas);
}

if (tidepoolCanvas) {
    tidepoolBackground = createTidepool(tidepoolCanvas);
}

document.querySelectorAll(".canvas").forEach(canvas => {
    createParticleSystem(canvas);
});*/

const rainCanvas = document.getElementById('canvas');
const backgrounds = {
    rain: {canvas: rainCanvas, controller: null},
    space: {canvas: spaceCanvas, controller: spaceBackground},
    tidepool: {canvas: tidepoolCanvas, controller: tidepoolBackground},
};

const backgroundButtons = document.querySelectorAll('.bg-toggle-btn');
function setBackgroundMode(mode) {

    backgroundButtons.forEach((button) => {
        const active = button.dataset.mode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    Object.entries(backgrounds).forEach(([name, bg]) => {
        const isActive = name === mode;
        if (bg.canvas) bg.canvas.style.opacity = isActive ? '1' : '0';
        if (bg.controller) isActive ? bg.controller.start() : bg.controller.stop();
    });

/*
    if (mode === "rain") {
        rainCanvas.style.opacity = '1';

        if (spaceBackground) spaceBackground.stop();
        else if (tidepoolBackground) tidepoolBackground.stop();

        if (spaceCanvas) spaceCanvas.style.opacity = '0';
        else if (tidepoolCanvas) tidepoolCanvas.style.opacity = '2';
        
    } else if (mode === "space") {
        rainCanvas.style.opacity = '0';

        if (spaceCanvas) spaceCanvas.style.opacity = '1';
        else if (tidepoolCanvas) tidepoolCanvas.style.opacity = '2';

        if (spaceBackground) spaceBackground.start();
        else if (tidepoolBackground) tidepoolBackground.start();
    } else if (mode === "tidepool") {
        rainCanvas.style.opacity = '0';

        if (tidepoolCanvas) tidepoolCanvas.style.opacity = '2';
        else if (spaceCanvas) spaceCanvas.style.opacity = '1';

        if (tidepoolBackground) tidepoolBackground.start();
        else if (spaceBackground) spaceBackground.start();
    }
        */
}

backgroundButtons.forEach(button => {
    button.addEventListener('click', function (){
        const mode = button.dataset.mode;
        localStorage.setItem('backgroundMode', mode);
        setBackgroundMode(mode);
    });
});

const savedBack = localStorage.getItem('backgroundMode') || 'rain';
setBackgroundMode(savedBack);
