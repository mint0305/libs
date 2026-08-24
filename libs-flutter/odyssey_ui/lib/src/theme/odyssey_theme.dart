import 'package:flutter/material.dart';

import 'tokens.dart';

abstract final class OdysseyThemeData {
  static ThemeData light({Color seedColor = const Color(0xff1677ff)}) =>
      _theme(seedColor, Brightness.light);

  static ThemeData dark({Color seedColor = const Color(0xff1677ff)}) =>
      _theme(seedColor, Brightness.dark);

  static ThemeData _theme(Color seedColor, Brightness brightness) {
    final colors = ColorScheme.fromSeed(
      seedColor: seedColor,
      brightness: brightness,
    );
    const radii = OdysseyRadii();
    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colors,
      visualDensity: VisualDensity.standard,
      scaffoldBackgroundColor: colors.surface,
      cardTheme: CardThemeData(
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radii.md),
          side: BorderSide(color: colors.outlineVariant),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(radii.sm),
        ),
      ),
      extensions: const [
        OdysseySpacing(),
        radii,
        OdysseyElevation(),
        OdysseyMotion(),
      ],
    );
  }
}
