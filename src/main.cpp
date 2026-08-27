#include "app.hpp"
#include "raylib.h"

#if defined(__EMSCRIPTEN__)
#include <emscripten.h>
#endif

namespace {
    void MainLoopTick() {
        g_app.Frame();
    }
}

int main() {
    const int kInitialWidth = 1280;
    const int kInitialHeight = 720;

    g_app.Init(kInitialWidth, kInitialHeight);

    #if defined(__EMSCRIPTEN__)
        emscripten_set_main_loop(MainLoopTick, 0, 1);
    #else
    
        while (!WindowShouldClose()) {
            MainLoopTick();
        }
        CloseWindow();
    #endif
        return 0;
}