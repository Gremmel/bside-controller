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
  std::cout << "Touch controls: palette edges, gaps, press-only selection, slider capture and endpoints passed\n";
}
