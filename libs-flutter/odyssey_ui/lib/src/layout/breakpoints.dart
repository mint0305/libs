import 'package:flutter/widgets.dart';

enum OdysseyWindowClass { compact, medium, expanded, large, extraLarge }

abstract final class OdysseyBreakpoints {
  static const double medium = 600;
  static const double expanded = 840;
  static const double large = 1200;
  static const double extraLarge = 1600;

  static OdysseyWindowClass fromWidth(double width) => switch (width) {
    < medium => OdysseyWindowClass.compact,
    < expanded => OdysseyWindowClass.medium,
    < large => OdysseyWindowClass.expanded,
    < extraLarge => OdysseyWindowClass.large,
    _ => OdysseyWindowClass.extraLarge,
  };
}

extension OdysseyWindowContext on BuildContext {
  OdysseyWindowClass get odysseyWindowClass =>
      OdysseyBreakpoints.fromWidth(MediaQuery.sizeOf(this).width);
}
