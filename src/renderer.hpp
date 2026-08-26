#pragma once
#include "raylib.h"
#include "particle_system.hpp"

namespace renderer {
    void DrawBackground(int screenWidth, int screenHeight);

    void DrawParticles(const ParticleSystem& system);
}