@echo off
setLocal

set SRC_DIR=src
set LIB_DIR=lib
set OUT_DIR=wasm
set OUT_NAME=app

if not exist %OUT_DIR% mkdir %OUT_DIR%

em++ %SRC_DIR%\*.cpp ^
    -I %LIB_DIR% ^
    -L %LIB_DIR% -lraylib^
    -std=c++17 -02 ^
    -DPLATFORM_WEB ^
    -s USE_GLFW=3 ^
    -s ASYNCIFY ^
    -s ALLOW_MEMORY_GROWTH=1 ^
    -s EXPORTED_RUNTIME_METHODS="[\"ccall\",\"cwrap\"]" ^
    -s EXPORTED_FUNCTIONS="[\"_main\",\"_app_set_particle_count\",\"_app_set_turbulence\",\"_app_set_speed\",\"_app_resize\"]" ^
    -o %OUT_DIR%\%OUT_NAME%.js

echo Built %OUT_DIR%\%OUT_NAME%.js (+ .wasm) -- open index.html to see the full site.
