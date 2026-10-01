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

function createWormhole(canvas) {
    const worm = setup(canvas);
    worm.cam.position.set(0, 0, 7);
    worm.cam.lookAt(0, 0, -80);

    const spaceGroup = new THREE.Group();
    worm.s.add(spaceGroup);

    const cnt = 7000;

    const Pts = new Float32Array(cnt * 3);
    const Clrs = new Float32Array(cnt * 3);

    const pgeo = new THREE.BufferGeometry();

    for (let i = 0; i < cnt; i++) {
        const i3 = i * 3;
        const z = -25 - Math.random() * 180;

        const depth = Math.abs(z);
        Pts[i3] = (Math.random() - 0.5) * depth * 1.35;
        Pts[i3 + 1] = (Math.random() - 0.5) *  depth * 0.85;
        Pts[i3 + 2] = z;

        const color = new THREE.Color();
        const type = Math.random();

        if (type < 0.72) {
            color.setRGB(0.85 + Math.random() * 0.15, 0.88 + Math.random() * 0.12, 1.0);
        } else if (type < 0.88) {
            color.setRGB(0.65, 0.80, 1.0);
        } else {
            color.setRGB(1.0, 0.72 + Math.random() * 0.18, 0.45 + Math.random() * 0.25);
        }

        Clrs[i3] = color.r;
        Clrs[i3 + 1] = color.g;
        Clrs[i3 + 2] = color.b;
    }

    pgeo.setAttribute('position', new THREE.Float32BufferAttribute(Pts, 3));
    pgeo.setAttribute('color', new THREE.Float32BufferAttribute(Clrs, 3));
    const mat = new THREE.PointsMaterial({size: 0.018, vertexColors: true, transparent:true, opacity:0.82, depthWrite:false, sizeAttenuation: true, blending: THREE.AdditiveBlending});

    const stars = new THREE.Points(pgeo, mat);

    spaceGroup.add(stars);

    function createStarCluster(x, y, z, radius, count, flatten = 1) {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const geom = new THREE.BufferGeometry();

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const distance = Math.pow(Math.random(), 1.8) * radius;
            const angle = Math.random() * Math.PI * 2;

            positions[i3] = x + Math.cos(angle) * distance;
            positions[i3 + 1] = y + Math.sin(angle) * distance * flatten;
            positions[i3 + 2] = z + (Math.random() - 0.5) * radius * 0.18;

            const color = new THREE.Color();
            const type = Math.random();

            if (type < 0.65) {
                color.setRGB(0.8 + Math.random() * 0.2, 0.85 + Math.random() * 0.15, 1.0);
            } else if (type < 0.85) {
                color.setRGB(0.55, 0.72, 1.0);
            } else {
                color.setRGB(1.0, 0.65 + Math.random() * 0.2, 0.4);
            }

            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const materi = new THREE.PointsMaterial({size: 0.022, vertexColors: true, transparent:true, opacity:0.55, depthWrite:false, sizeAttenuation: true, blending: THREE.AdditiveBlending})

        const cluster = new THREE.Points(geom, materi);
        spaceGroup.add(cluster);
        return cluster;
    }

    createStarCluster(-38, 14, -95, 15, 900, 0.5);
    createStarCluster(42, -18, -125, 19, 1100, 0.45);
    createStarCluster(-48, -30, -165, 24, 1300, 0.5);
    createStarCluster(46, 36, -195, 22, 850, 0.45);

    function createNebulaTexture(colors, blobCnt = 55) {
        const size = 512;
        const canvasTexture = document.createElement('canvas');
        canvasTexture.width = size;
        canvasTexture.height = size;

        const ctx = canvasTexture.getContext('2d');
        ctx.clearRect(0, 0, size, size);

        function centerBiasedPoint(maxDist) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.pow(Math.random(), 1.7) * maxDist;
            return [size / 2 + Math.cos(angle) * dist, size / 2 + Math.sin(angle) * dist];
        }

        for (let i = 0; i < blobCnt; i++) {
            const [x, y] = centerBiasedPoint(size * 0.4);

            const radius = 15 + Math.random() * 65;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

            const alpha = 0.015 + Math.random() * 0.045;

            gradient.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`);
            gradient.addColorStop(0.25, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.7})`);
            gradient.addColorStop(0.6, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 0.25})`);
            gradient.addColorStop(1, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.save();
        ctx.filter = 'blur(6px)';
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 25; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            const [startX, startY] = centerBiasedPoint(size * 0.32);
            const length = 50 + Math.random() * 110;
            const angle = Math.random() * Math.PI * 2;
            const endX = startX + Math.cos(angle) * length;
            const endY = startY + Math.sin(angle) * length;

            const gradient = ctx.createLinearGradient(startX, startY, endX, endY);
            const alpha = 0.02 + Math.random() * 0.035;
            
            gradient.addColorStop(0, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);
            gradient.addColorStop(0.25, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`);
            gradient.addColorStop(0.5, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha * 1.5})`);
            gradient.addColorStop(0.75, `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`);
            gradient.addColorStop(1, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 4 + Math.random() * 8;
            ctx.beginPath();

            ctx.moveTo(startX, startY);

            const midX = (startX + endX) / 2 + (Math.random() - 0.5) * 60;
            const midY = (startY + endY) / 2 + (Math.random() - 0.5) * 60;
            ctx.quadraticCurveTo(midX, midY, endX, endY);
            ctx.stroke();
        }

        ctx.restore();
        ctx.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 35; i++) {
            const [x, y] = centerBiasedPoint(size, 0.35);
            const radius = 15 + Math.random() * 60;
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

            gradient.addColorStop(0, 'rgba(0, 0, 0, 0.35)');
            gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.12)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);

            ctx.fill();
        }
        ctx.globalCompositeOperation = 'destination-in';
        const vignette = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 3, size * 0.48);
        vignette.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
        vignette.addColorStop(0.5, 'rgba(0, 0, 0, 0.9)');
        vignette.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, size, size);
        ctx.globalCompositeOperation = 'source-over';

        const texture = new THREE.CanvasTexture(canvasTexture);
        texture.needsUpdate = true;
        return texture;
    }

    function createNebula(x, y, z, scaleX, scaleY, colors, opacity) {
        const texture = createNebulaTexture(colors);
        const materi = new THREE.SpriteMaterial({map: texture, transparent: true, opacity: opacity, depthWrite: false, blending: THREE.AdditiveBlending});

        const nebula = new THREE.Sprite(materi);
        nebula.position.set(x, y, z);
        nebula.scale.set(scaleX, scaleY, 1);
        nebula.rotation.z = Math.random() * Math.PI;

        spaceGroup.add(nebula);
        return nebula;
    }

    createNebula(-22, 8, -90, 70, 48, [
        [40, 100, 225],
        [90, 40, 225],
        [150, 70, 225]
    ], 0.75);

    createNebula(30, -12, -135, 78, 53, [
        [225, 40, 100],
        [180, 30, 225],
        [225, 80, 40]
    ], 0.65);

    createNebula(-8, -24, -175, 90, 60, [
        [20, 180, 225],
        [30, 100, 225],
        [80, 220, 225]
    ], 0.55);

    const rings = [];
    const ringcnt = 18;

    for (let i = 0; i < ringcnt; i++) {
        const ge = new THREE.TorusGeometry(1.8 + i * 0.08, 0.018, 8, 96);

        const matr = new THREE.MeshBasicMaterial({color: i % 3 === 0 ? 0x8fcfff : i % 3 === 1 ? 0x9c7cff : 0x6be8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false});
        const ring = new THREE.Mesh(ge, matr);

        ring.position.z = -i * 1.35;
        //ring.rotation.x = Math.PI / 2;

        worm.s.add(ring);
        rings.push(ring);
    }

    let transitioning = false;
    let running = false;

    function createEventHorizonTexture() {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);

        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(0.25, 'rgba(190,210,255,0.55)');
        g.addColorStop(0.6, 'rgba(120,120,255,0.15)');
        g.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(c);
    }

    const horizonMat = new THREE.SpriteMaterial({map: createEventHorizonTexture(), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending,});
    const eventHorizon = new THREE.Sprite(horizonMat);
    eventHorizon.position.set(0, 0, -80);
    eventHorizon.scale.set(14, 14, 1);
    worm.s.add(eventHorizon);

    function wormholeAnim() {
/*
        const posi = pgeo.attributes.position.array;

        for (let i = 0; i < cnt; i++){
            const i3 = i * 3;
            posi[i3] += Vel[i];

            if (posi[i3 + 2] > 8) {
                posi[i3 + 2] = -14;

                posi[i3] = (Math.random() - 0.5) * 14;
                posi[i3 + 1] = (Math.random() - 0.5) * 9;
            }
        }

        pgeo.attributes.position.needsUpdate = true;
*/
        if (!transitioning) {
            worm.cam.position.x += (mouse.x * 0.15 - worm.cam.position.x) * 0.01;
            worm.cam.position.y += (mouse.y * 0.10 - worm.cam.position.y) * 0.01;
        }

        worm.cam.lookAt(0, 0, -80);
        worm.r.render(worm.s, worm.cam);
       if (running) {
        requestAnimationFrame(wormholeAnim);
       }
    }

    function transition(callback) {
        if (transitioning) return;
        transitioning = true;
        let progress = 0;

        worm.cam.position.set(0, 0, 7);

        function animateTransition() {
            progress += 0.018;

            worm.cam.position.z -= 0.10 + progress * 1.25;
            const pos = pgeo.attributes.position.array;

            for (let i = 0; i < cnt; i++) {
                const i3 = i * 3;
                pos[i3 + 2] += 0.25 + progress * 0.35;

            if (pos[i3 + 2] > 8) {
                pos[i3 + 2] = -160 - Math.random() * 60;
            }
        }

        pgeo.attributes.position.needsUpdate = true;
        mat.size = 0.018 + progress * 0.055;
        mat.opacity = Math.min(1, 0.82 + progress * 0.25);

        spaceGroup.position.z += 0.05 + progress * 0.35;
        spaceGroup.scale.z = 1 + progress * 6;

        rings.forEach((ring, index) => {
            ring.material.opacity = Math.min(0.8, progress * 1.6);
            const ringScale = 1 + progress * (index + 1) * 0.075;

            ring.scale.set(ringScale, ringScale, ringScale);
            ring.rotation.z += 0.015 + progress * 0.05;
        });

        worm.r.render(worm.s, worm.cam);
        if (progress < 1) {
            requestAnimationFrame(animateTransition);
        } else {
            if (callback) {
                callback();
            }

            setTimeout(() => {
                worm.cam.position.set(0, 0, 7);
                worm.cam.lookAt(0, 0, -80);
                spaceGroup.position.set(0, 0, 0);
                spaceGroup.scale.set(1, 1, 1);
                mat.size = 0.018;
                mat.opacity = 0.82;

                rings.forEach((ring, index) => {
                    ring.material.opacity = 0;
                    ring.scale.set(1, 1, 1);
                    ring.position.z = -index * 1.35;
                });
                transitioning = false;
            }, 1000);
        }
    }
    animateTransition();
    }

    return {
        start: function () {
            if (!running) {
                running = true;
                requestAnimationFrame(wormholeAnim);
            }
        },
        stop: function () {
            running = false;
        },
        transition: transition
    };
}

var spaceCanvas = document.getElementById('space-canvas');
var spaceBackground = spaceCanvas ? createParticleSystem(spaceCanvas) : null;

var tidepoolCanvas = document.getElementById('tidepool-canvas');
var tidepoolBackground = tidepoolCanvas ? createTidepool(tidepoolCanvas) : null;

var wormholeCanvas = document.getElementById('wormhole-canvas');
var wormholeBackground = wormholeCanvas ? createWormhole(wormholeCanvas) : null;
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
    wormhole: {canvas: wormholeCanvas, controller: wormholeBackground},
};

const backgroundButtons = document.querySelectorAll('.bg-toggle-btn');
let currentBackgroundMode = 'rain';
function setBackgroundMode(mode) {
    currentBackgroundMode = mode;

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

document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;

    if (currentBackgroundMode !== 'wormhole') return;

    if (link.target === '_blank') return;

    if (link.origin !== window.location.origin) return;

    event.preventDefault();
    const destination = link.href;

    if (wormholeBackground) {
        wormholeBackground.transition(() => {
            window.location.href = destination;
        });
    } else {
        window.location.href = destination;
    }
});
