import 'package:flutter/material.dart';

import 'tokens.dart';

extension OdysseyThemeContext on BuildContext {
  OdysseySpacing get spacing =>
      Theme.of(this).extension<OdysseySpacing>() ?? const OdysseySpacing();
  OdysseyRadii get radii =>
      Theme.of(this).extension<OdysseyRadii>() ?? const OdysseyRadii();
  OdysseyElevation get elevation =>
      Theme.of(this).extension<OdysseyElevation>() ?? const OdysseyElevation();
  OdysseyMotion get motion =>
      Theme.of(this).extension<OdysseyMotion>() ?? const OdysseyMotion();
}
