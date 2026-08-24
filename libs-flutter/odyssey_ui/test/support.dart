import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

Future<void> setSurfaceSize(
  WidgetTester tester,
  double width, [
  double height = 900,
]) async {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = Size(width, height);
  addTearDown(() {
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
  });
}

Widget odysseyTestApp(Widget child) => MaterialApp(
  theme: OdysseyThemeData.light(),
  darkTheme: OdysseyThemeData.dark(),
  home: child,
);
