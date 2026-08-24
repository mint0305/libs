import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

import '../support.dart';

void main() {
  testWidgets('action region supports keyboard activation', (tester) async {
    var activations = 0;
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          body: OdysseyActionRegion(
            autofocus: true,
            onActivate: () => activations++,
            builder: (_, focused, hovered) => Text(focused ? '已聚焦' : '未聚焦'),
          ),
        ),
      ),
    );
    await tester.pump();

    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    expect(activations, 1);
  });

  testWidgets('shortcut scope dispatches registered actions', (tester) async {
    var activations = 0;
    await tester.pumpWidget(
      odysseyTestApp(
        OdysseyShortcutScope(
          autofocus: true,
          shortcuts: const {
            SingleActivator(LogicalKeyboardKey.keyK, meta: true):
                ActivateIntent(),
          },
          actions: {
            ActivateIntent: CallbackAction<ActivateIntent>(
              onInvoke: (_) {
                activations++;
                return null;
              },
            ),
          },
          child: const Scaffold(body: Text('快捷键区域')),
        ),
      ),
    );
    await tester.pump();

    await tester.sendKeyDownEvent(LogicalKeyboardKey.metaLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.keyK);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.metaLeft);
    expect(activations, 1);
  });
}
