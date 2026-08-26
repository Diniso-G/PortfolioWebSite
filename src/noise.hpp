#pragma once

namespace noise {
    float ValueNoise2D(float x, float y, int seed);

    void CurlNoise2D(float x, float y, float t, int seed, float epsilon, float& outDx, float& outDy);
}