import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

import '../support.dart';

void main() {
  testWidgets('form dialog becomes fullscreen on compact windows', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    await tester.pumpWidget(
      odysseyTestApp(
        Builder(
          builder: (context) => TextButton(
            onPressed: () => showOdysseyAdaptiveDialog<void>(
              context: context,
              builder: (_) => const OdysseyAdaptiveDialog(
                kind: OdysseyDialogKind.form,
                title: Text('编辑'),
                content: TextField(),
              ),
            ),
            child: const Text('打开'),
          ),
        ),
      ),
    );
    await tester.tap(find.text('打开'));
    await tester.pumpAndSettle();
    expect(find.byType(Dialog), findsOneWidget);
    expect(find.byIcon(Icons.close), findsOneWidget);
  });

  testWidgets('sheet uses bottom sheet on compact and side sheet on wide', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    Widget launcher() => Builder(
      builder: (context) => TextButton(
        onPressed: () => showOdysseyAdaptiveSheet<void>(
          context: context,
          builder: (_) => const Text('面板内容'),
        ),
        child: const Text('打开面板'),
      ),
    );
    await tester.pumpWidget(odysseyTestApp(launcher()));
    await tester.tap(find.text('打开面板'));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsOneWidget);
    await tester.tapAt(const Offset(10, 10));
    await tester.pumpAndSettle();

    tester.view.physicalSize = const Size(1000, 900);
    await tester.pumpWidget(odysseyTestApp(launcher()));
    await tester.tap(find.text('打开面板'));
    await tester.pumpAndSettle();
    expect(find.text('面板内容'), findsOneWidget);
    expect(find.byType(BottomSheet), findsNothing);
  });
}
