# Portfolio Site

A complete portfolio site with real C++/ WebAssembly flow field particle simulation as its hero background. An actual raylib app compiled to Wasm and running live in the page. Following is a js file simulating floating particle across the screen.

# How to open

The compiled `wasm/app.js` + `wasm/app.wasm` are already built and checked in. All that's left is to run on live server in VS Code or from this:

```bash
python3 -m http.server 8000
# Then go to browser and type http://localhost:8000/
```

## Folder structure

```
index.html
css/style.css all styling of the website
js/site.js wires the wasm module into the hero canvas and hud sliders
js/script.js creates Three animation simulating floating particles in space.
wasm/app.js 
wasm/app.wasm
src/
lib/
build.bat
```

## Rebuilding the simulation after changing c++
You need to have `em++` on the `PATH`.
Then type this on the path:
```bash
./build.bat
```

## DINISO GWABENI
