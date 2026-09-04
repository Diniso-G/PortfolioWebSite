#pragma once
#include "raylib.h"
#include <vector>

struct Particle {
    Vector2 position{0, 0};
    Vector2 velocity{0, 0};

    float speedFactor = 1.0f;
    float lengthFactor = 1.0f;
    float colorSeed = 0.0f;
};

struct SimParams {

    float windStrength = 1.0f;
    float speedScale = 0.20f;

    bool umbrellaActive = true;

    float umbrellaRadius = 150.0f;
    float umbrellaStrength = 1100.0f;
};

class ParticleSystem {
    public:
    ParticleSystem() = default;

    void SetCount(int count, float boundsWidth, float boundsHeight);

    void Update(float dt, Vector2 pointerPos, bool pointerActive, float time, float boundsWidth, float boundsHeight);

    void SetParams(const SimParams& params) { params_ = params; }
    const SimParams& GetParams() const { return params_; }

    const std::vector<Particle>& GetParticles() const { return particles_; }

    private:
    std::vector<Particle> particles_;
    SimParams params_;
};
