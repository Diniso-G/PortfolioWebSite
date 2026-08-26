#include "noise.hpp"
#include <cmath>

namespace noise {
    namespace {
        inline float Hash(int x, int y, int seed) {
            unsigned int h = static_cast<unsigned int>(x * 374761393 + y * 668265263 + seed * 2147483647u);
            h = (h ^ (h >> 13)) * 1274126177u;
            h ^= (h >> 16);
            return static_cast<float>(h & 0x00ffffff) / static_cast<float>(0x01000000);
        }

        inline float Smooth(float t) {
            return t * t * (3.0f - 2.0f * t);
        }

        inline float Lerp(float a, float b, float t) {
            return a + (b - a) * t;
        }
    }

    float ValueNoise2D(float x, float y, int seed) {
        int x0 = static_cast<int>(std::floor(x));
        int y0 = static_cast<int>(std::floor(y));
        int x1 = x0 + 1;
        int y1 = y0 + 1;

        float sx = Smooth(x - static_cast<float>(x0));
        float sy = Smooth(y - static_cast<float>(y0));

        float n00 = Hash(x0, y0, seed);
        float n10 = Hash(x1, y0, seed);
        float n01 = Hash(x0, y1, seed);
        float n11 = Hash(x1, y1, seed);

        float nx0 = Lerp(n00, n10, sx);
        float nx1 = Lerp(n01, n11, sx);
        float n = Lerp(nx0, nx1, sy);

        return n * 2.0f - 1.0f;
    }

    void CurlNoise2D(float x, float y, float t, int seed, float epsilon, float& outDx, float& outDy) {
        const float sx = x + t;
        const float sy = y + t * 0.5f;

        float n_yPlus = ValueNoise2D(sx, sy + epsilon, seed);
        float n_yMinus = ValueNoise2D(sx, sy - epsilon, seed);
        float dPotential_dy = (n_yPlus - n_yMinus) / (2.0f * epsilon);

        float n_xPlus = ValueNoise2D(sx + epsilon, sy, seed);
        float n_xMinus = ValueNoise2D(sx - epsilon, sy, seed);
        float dPotential_dx = (n_xPlus - n_xMinus) / (2.0f * epsilon);

        outDx = dPotential_dy;
        outDy = -dPotential_dx;
    }
}
