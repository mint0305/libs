import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

import '../support.dart';

void main() {
  testWidgets('expanded settings uses section navigation', (tester) async {
    await setSurfaceSize(tester, 1000);
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          body: OdysseyAdaptiveSettings(
            sections: const [
              OdysseySettingsSection(title: '账号', content: Text('账号设置')),
              OdysseySettingsSection(title: '通知', content: Text('通知设置')),
            ],
          ),
        ),
      ),
    );

    expect(find.text('账号设置'), findsOneWidget);
    expect(find.text('通知设置'), findsNothing);
    await tester.tap(find.text('通知'));
    await tester.pump();
    expect(find.text('通知设置'), findsOneWidget);
  });

  testWidgets('compact master detail shows detail with a back action', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    var closed = false;
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          body: OdysseyAdaptiveMasterDetail(
            list: const Text('会员列表'),
            detail: const Text('会员详情'),
            hasSelection: true,
            onCloseDetail: () => closed = true,
          ),
        ),
      ),
    );

    expect(find.text('会员详情'), findsOneWidget);
    expect(find.text('会员列表'), findsNothing);
    await tester.tap(find.byType(BackButton));
    expect(closed, isTrue);
  });

  testWidgets('expanded master detail keeps list and detail side by side', (
    tester,
  ) async {
    await setSurfaceSize(tester, 1000);
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          body: OdysseyAdaptiveMasterDetail(
            list: const Text('会员列表'),
            detail: const Text('会员详情'),
            hasSelection: true,
            onCloseDetail: () {},
          ),
        ),
      ),
    );

    expect(find.text('会员列表'), findsOneWidget);
    expect(find.text('会员详情'), findsOneWidget);
  });
}
