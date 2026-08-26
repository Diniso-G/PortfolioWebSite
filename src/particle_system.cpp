#include "particle_system.hpp"
#include "raymath.h"
#include <cstdlib>
#include <cmath>

namespace {
    inline float RandomFloat01() {
        return static_cast<float>(rand()) / static_cast<float>(RAND_MAX);
    }

    inline float RandomRange(float lo, float hi) {
        return lo + RandomFloat01() * (hi - lo);
    }

    constexpr float kBaseFallSpeed = 640.0f;
    constexpr float kWindPeriodSeconds = 22.0f;
    constexpr float kMaxWindAngleRadians = 0.5f;
    constexpr float kVelocityResponsiveness = 7.0f;
}

void ParticleSystem::SetCount(int count, float boundsWidth, float boundsHeight) {
    if (count < 0) count = 0;
    particles_.resize(static_cast<size_t>(count));

    for (auto& p : particles_) {
        p.position = {RandomRange(0.0f, boundsWidth), RandomRange(-boundsHeight, boundsHeight)};
        p.velocity = {0.0f, kBaseFallSpeed};
        p.speedFactor = RandomRange(0.75f, 1.25f);
        p.lengthFactor = RandomRange(0.7f, 1.3f);
        p.colorSeed = RandomFloat01();
    }
}

void ParticleSystem::Update(float dt, Vector2 pointerPos, bool pointerActive, float time, float boundsWidth, float boundsHeight) {
    if (dt > 1.0f / 20.0f) dt = 1.0f / 20.0f;

    const float windAngle = std::sin(2.0f * PI * time / kWindPeriodSeconds) * kMaxWindAngleRadians * params_.windStrength;

    for (auto& p : particles_) {
        const float fallSpeed = kBaseFallSpeed * p.speedFactor * params_.speedScale;
        Vector2 targetVelocity = {std::sin(windAngle) * fallSpeed, std::cos(windAngle) * fallSpeed};

        float blend = 1.0f - std:: exp(-kVelocityResponsiveness * dt);
        p.velocity = Vector2Lerp(p.velocity, targetVelocity, blend);

        if (pointerActive && params_.umbrellaActive) {
            Vector2 fromPointer = Vector2Subtract(p.position, pointerPos);
            float dist = Vector2Length(fromPointer);
            if (dist > 1.0f && dist < params_.umbrellaRadius) {
                float falloff = 1.0f - (dist / params_.umbrellaRadius);
                falloff = falloff * falloff;
                Vector2 pushDir = Vector2Scale(fromPointer, 1.0f / dist);
                Vector2 push = Vector2Scale(pushDir, params_.umbrellaStrength * falloff);
                p.velocity = Vector2Add(p.velocity, Vector2Scale(push, dt));
            }
        }

        p.position = Vector2Add(p.position, Vector2Scale(p.velocity, dt));

        if (p.position.y > boundsHeight + 20.0f) {
            p.position.y = RandomRange(-60.0f, -10.0f);
            p.position.x = RandomRange(-100.0f, boundsWidth + 100.0f);
            p.speedFactor = RandomRange(0.75f, 1.25f);
            p.lengthFactor = RandomRange(0.7f, 1.3f);
        }

        if (p.position.x < -150.0f) p.position.x = boundsWidth + 100.0f;
        if (p.position.x > boundsWidth + 150.0f) p.position.x = - 100.0f;
    }
}