#include "renderer.hpp"
#include "raymath.h"
#include <cmath>

namespace renderer {
    namespace {
        constexpr Color kBackgroundTop = { 8, 10, 20, 255};
        constexpr Color kBackgroundBottom = { 18, 22, 38, 255};
    }

    void DrawBackground(int screenWidth, int screenHeight) {
        DrawRectangleGradientV(0, 0, screenWidth, screenHeight, kBackgroundTop, kBackgroundBottom);
    }

    void DrawParticles(const ParticleSystem& system) {
        const auto& particles = system.GetParticles();
        if (particles.empty()) return;

        for (const auto& p : particles) {
            float speed = Vector2Length(p.velocity);

            float streakLength = speed * 0.045f * p.lengthFactor;
            if (streakLength < 6.0f) streakLength = 6.0f;
            if (streakLength > 46.0f) streakLength = 46.0f;

            Vector2 dir = (speed > 1.0f) ? Vector2Scale(p.velocity, 1.0f / speed) : Vector2{0, 1};
            Vector2 tail = Vector2Subtract(p.position, Vector2Scale(dir, streakLength));

            unsigned char alpha = static_cast<unsigned char> (120.0f + p.colorSeed * 90.0f);
            Color streakColor = {198, 214, 255, alpha};

            DrawLineEx(tail, p.position, 1.4f, streakColor);

            Color headColor = {255, 235, 255, static_cast<unsigned char>(alpha * 0.9f)};
            DrawCircleV(p.position, 1.1f, headColor);
        }
    }
}