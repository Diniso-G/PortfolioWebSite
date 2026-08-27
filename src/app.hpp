#pragma once
#include "particle_system.hpp"

class App {
    public:

    void Init(int width, int height);

    void Frame();

    void Resize(int width, int height);

    void SetParticleCount(int count);
    void SetTurbulence(float turbulence);
    void SetSpeedScale(float speedScale);
    void SetMode(int mode);

    private:

    ParticleSystem particles_;
    int screenWidth_ = 0;
    int screenHeight_ = 0;
    float elapsedTime_ = 0.0f;
    bool prevTouchDown_ = false;
};

extern App g_app;