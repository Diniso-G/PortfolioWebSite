import * as THREE from 'three';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';

const mouse = new THREE.Vector2(0.0);
window.addEventListener('pointermove', e=>{
    mouse.x=(e.clientX/innerWidth)*2-1;
    mouse.y=-(e.clientY/innerHeight)*2+1;
});

function setup(canvas) {
    const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.setSize(canvas.clientWidth, canvas.clientHeight, false);

    const s = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, canvas.clientWidth/canvas.clientHeight, 0.1, 2000);
    cam.position.z = 4;
    cam.lookAt(0,0,0);

    function resize() {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        r.setSize(w, h, false);
        cam.aspect = w/h
        cam.updateProjectionMatrix()
    };

    addEventListener('resize', resize);
    resize();
    return {r, s, cam};
}

//const ast = setup(document.querySelector("#canvas"));

function createParticleSelection(canvas) {
    const astroid = setup(canvas);
const astroidPts = new THREE.Group();
astroid.s.add(astroidPts);
const loader = new FontLoader();
loader.load('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/fonts/helvetiker_regular.typeface.json', font => {
    const geo = new TextGeometry('TEXT', {font, size:1.25, depth:0.12, curveSegments:3, bevelEnabled:false});
    geo.computeBoundingBox();
    const box = geo.boundingBox;
    const w = box.max.x - box.min.x;
    const pos = [];
    const temp = new THREE.Vector3();
    for (let i = 0; i < 6500; i++) {
        temp.set((Math.random() - 0.5) * w * 1.3, (Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.2);
        pos.push(temp.x - w / 2, temp.y - 0.4, temp.z);
       /* const target = new THREE.Vector3(temp.x, temp.y, temp.z);
        if (Math.random() < 0.72) {
            target.x += (Math.random() - 0.5) * 0.15;
            target.y += (Math.random() - 0.5) * 0.15;
        }
        pos.push(target.x - w / 2, target.y - 0.4, target.z)*/
    }

    const pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({color:0xdde7ff, size: 0.025, transparent:true, opacity:0.9});
    astroidPts.add(new THREE.Points(pgeo, mat));
});

function astroidAnim() {
    astroidPts.rotation.y += 0.0007;
    astroidPts.rotation.x += (mouse.y * 0.06 - astroidPts.rotation.x) * 0.015;
    astroidPts.position.x += (mouse.x * 0.8 - astroidPts.position.x) * 0.015;
    astroid.r.render(astroid.s, astroid.cam);
    requestAnimationFrame(astroidAnim);
}

requestAnimationFrame(astroidAnim);
}

document.querySelectorAll(".canvas").forEach(canvas => {
    createParticleSelection(canvas);
});
