#include "../display_controls.h"

#include <cassert>
#include <iostream>

int main() {
  using namespace bedside_ui;

  for (int index = 0; index < 6; ++index) {
    const int x = 32 + index * 44;
    const auto action = touch_action(x, 310, x, 310, true);
    assert(action.control == (index == 5 ? Control::OFF : Control::COLOR));
    assert(action.color_index == static_cast<size_t>(index));
    assert(touch_action(x + 35, 345, x + 35, 345, true).control == action.control);
    assert(touch_action(x + 36, 328, x + 36, 328, true).control == Control::NONE);
    assert(touch_action(x, 346, x, 346, true).control == Control::NONE);
    assert(touch_action(x, 328, x, 328, false).control == Control::NONE);
  }
  assert(touch_action(31, 328, 31, 328, true).control == Control::NONE);
  assert(touch_action(50, 309, 50, 309, true).control == Control::NONE);
  assert(touch_action(300, 328, 300, 328, true).control == Control::NONE);

  const auto middle = touch_action(160, 408, 160, 408, true);
  assert(middle.control == Control::BRIGHTNESS && middle.brightness == 0.5f);
  const auto left = touch_action(0, 100, 160, 408, false);
  const auto right = touch_action(319, 479, 160, 408, false);
  assert(left.control == Control::BRIGHTNESS && left.brightness == 0.0f);
  assert(right.control == Control::BRIGHTNESS && right.brightness == 1.0f);
  assert(touch_action(40, 408, 40, 408, true).brightness == 0.0f);
  assert(touch_action(280, 408, 280, 408, true).brightness == 1.0f);
  assert(touch_action(160, 408, 160, 200, false).control == Control::NONE);
  assert(touch_action(160, 408, 31, 408, false).control == Control::NONE);
  assert(touch_action(160, 408, 289, 408, false).control == Control::NONE);
  assert(touch_action(160, 408, 160, 430, false).control == Control::NONE);

  assert(next_backlight_brightness(0.50f, true, true) == 0.55f);
  assert(next_backlight_brightness(0.50f, true, false) == 0.45f);
  assert(next_backlight_brightness(0.98f, true, true) == 1.0f);
  assert(next_backlight_brightness(1.0f, true, true) == 1.0f);
  assert(next_backlight_brightness(0.02f, true, false) == 0.0f);
  assert(next_backlight_brightness(0.80f, false, true) == 0.05f);
  assert(next_backlight_brightness(0.80f, false, false) == 0.0f);
  float brightness = 1.0f;
  for (int step = 0; step < 20; ++step) {
    brightness = next_backlight_brightness(brightness, true, false);
  }
  assert(brightness == 0.0f);
  for (int step = 0; step < 20; ++step) {
    brightness = next_backlight_brightness(brightness, true, true);
  }
  assert(brightness == 1.0f);
  std::cout << "Display controls: touch hit tests and backlight steps/limits/off recovery passed\n";
}
