#pragma once

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <cstdint>

namespace bedside_ui {

struct Rgb {
  uint8_t red;
  uint8_t green;
  uint8_t blue;
};

constexpr std::array<Rgb, 5> COLORS{{
    {255, 0, 0}, {0, 255, 0}, {0, 0, 255}, {128, 0, 255}, {255, 255, 255},
}};
constexpr int BUTTON_X = 32;
constexpr int BUTTON_Y = 310;
constexpr int BUTTON_SIZE = 36;
constexpr int BUTTON_SPACING = 44;
constexpr int SLIDER_LEFT = 40;
constexpr int SLIDER_RIGHT = 280;
constexpr int SLIDER_Y = 408;
constexpr int SLIDER_HIT_TOP = 390;
constexpr int SLIDER_HIT_BOTTOM = 430;

enum class Control { NONE, COLOR, OFF, BRIGHTNESS };

struct TouchAction {
  Control control = Control::NONE;
  size_t color_index = 0;
  float brightness = 0.0f;
};

constexpr TouchAction touch_action(int x, int y, int origin_x, int origin_y, bool pressed) {
  if (pressed && y >= BUTTON_Y && y < BUTTON_Y + BUTTON_SIZE && x >= BUTTON_X) {
    const int offset = x - BUTTON_X;
    const size_t index = offset / BUTTON_SPACING;
    if (index <= COLORS.size() && offset % BUTTON_SPACING < BUTTON_SIZE) {
      return {index == COLORS.size() ? Control::OFF : Control::COLOR, index, 0.0f};
    }
  }
  // Keep a slider gesture captured even when the finger leaves its hit area.
  if (origin_x >= SLIDER_LEFT - 8 && origin_x <= SLIDER_RIGHT + 8 &&
      origin_y >= SLIDER_HIT_TOP && origin_y < SLIDER_HIT_BOTTOM) {
    const float position = static_cast<float>(
        std::clamp(x, SLIDER_LEFT, SLIDER_RIGHT) - SLIDER_LEFT) /
        (SLIDER_RIGHT - SLIDER_LEFT);
    const float brightness = 0.1f + position * 0.9f;
    return {Control::BRIGHTNESS, 0, brightness};
  }
  return {};
}

inline float next_backlight_brightness(float brightness, bool is_on, bool brighter) {
  const int percent = is_on ? static_cast<int>(std::lround(brightness * 100)) : 0;
  return std::clamp(percent + (brighter ? 5 : -5), 0, 100) / 100.0f;
}

}  // namespace bedside_ui
