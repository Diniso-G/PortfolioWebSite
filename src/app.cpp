#include "app.hpp"
#include "renderer.hpp"
#include "raylib.h"

#if defined(__EMSCRIPTEN__)
#include <emscripten.h>
#endif

App g_app;

namespace {
    constexpr int kDefaultParticleCount = 2200;
}

void App::Init(int width, int height) {
    screenWidth_ = width;
    screenHeight_ = height;

    SetConfigFlags(FLAG_WINDOW_RESIZABLE | FLAG_MSAA_4X_HINT);
    InitWindow(width, height, "Rain- Umbrella Field");
    SetTargetFPS(0);

    particles_.SetCount(kDefaultParticleCount, static_cast<float>(width), static_cast<float>(height));

    SimParams params;
    particles_.SetParams(params);
}

void App::Resize(int width, int height) {
    if (width <= 0 || height <= 0) return;
    screenWidth_ = width;
    screenHeight_ = height;
    SetWindowSize(width, height);
}

void App::Frame() {
    float dt = GetFrameTime();
    elapsedTime_ += dt;

    bool touchDown = GetTouchPointCount() > 0;
    Vector2 pointerPos = touchDown ? GetTouchPosition(0) : GetMousePosition();

    bool touchPressedThisFrame = touchDown && !prevTouchDown_;
    prevTouchDown_ = touchDown;

    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || touchPressedThisFrame) {
        SimParams p = particles_.GetParams();
        p.umbrellaActive = !p.umbrellaActive;
        particles_.SetParams(p);
    }

    particles_.Update(dt, pointerPos, true, elapsedTime_, static_cast<float>(screenWidth_), static_cast<float>(screenHeight_));

    BeginDrawing();
    renderer::DrawBackground(screenWidth_, screenHeight_);
    renderer::DrawParticles(particles_);
    EndDrawing();
}

void App::SetParticleCount(int count) {
    particles_.SetCount(count, static_cast<float>(screenWidth_), static_cast<float>(screenHeight_));
}

void App::SetTurbulence(float turbulence) {
    SimParams p = particles_.GetParams();
    p.windStrength = turbulence;
    particles_.SetParams(p);
}

void App::SetSpeedScale(float speedScale) {
    SimParams p = particles_.GetParams();
    p.speedScale = speedScale;
    particles_.SetParams(p);
}

void App::SetMode(int mode) {
    SimParams p = particles_.GetParams();
    p.umbrellaActive = (mode != 0);
    particles_.SetParams(p);
}

#if defined(__EMSCRIPTEN__)
extern "C" {
    EMSCRIPTEN_KEEPALIVE
    void app_set_particle_count(int count) {
        g_app.SetParticleCount(count);
    }

    EMSCRIPTEN_KEEPALIVE
    void app_set_turbulence(float turbulence) {
        g_app.SetTurbulence(turbulence);
    }

    EMSCRIPTEN_KEEPALIVE
    void app_set_speed(float speed) {
        g_app.SetSpeedScale(speed);
    }

    EMSCRIPTEN_KEEPALIVE
    void app_set_mode(int mode) {
        g_app.SetMode(mode);
    }

    EMSCRIPTEN_KEEPALIVE
    void app_resize(int width, int height) {
        g_app.Resize(width, height);
    }
}
#endif
