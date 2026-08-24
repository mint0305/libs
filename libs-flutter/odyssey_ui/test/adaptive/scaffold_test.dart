import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

import '../support.dart';

void main() {
  const destinations = [
    OdysseyDestination(label: '首页', icon: Icon(Icons.home_outlined)),
    OdysseyDestination(label: '订单', icon: Icon(Icons.receipt_outlined)),
    OdysseyDestination(label: '会员', icon: Icon(Icons.people_outline)),
  ];

  test('uses Material window size classes', () {
    expect(OdysseyBreakpoints.fromWidth(390), OdysseyWindowClass.compact);
    expect(OdysseyBreakpoints.fromWidth(600), OdysseyWindowClass.medium);
    expect(OdysseyBreakpoints.fromWidth(840), OdysseyWindowClass.expanded);
    expect(OdysseyBreakpoints.fromWidth(1200), OdysseyWindowClass.large);
    expect(OdysseyBreakpoints.fromWidth(1600), OdysseyWindowClass.extraLarge);
  });

  testWidgets('selects navigation chrome from available width', (tester) async {
    await setSurfaceSize(tester, 390);
    await tester.pumpWidget(
      odysseyTestApp(
        OdysseyAdaptiveScaffold(
          destinations: destinations,
          selectedIndex: 0,
          onDestinationSelected: (_) {},
          body: const Text('内容'),
        ),
      ),
    );
    expect(find.byType(NavigationBar), findsOneWidget);

    tester.view.physicalSize = const Size(700, 900);
    await tester.pumpAndSettle();
    expect(find.byType(NavigationRail), findsOneWidget);
    expect(
      tester.widget<NavigationRail>(find.byType(NavigationRail)).extended,
      isFalse,
    );

    tester.view.physicalSize = const Size(1000, 900);
    await tester.pumpAndSettle();
    expect(
      tester.widget<NavigationRail>(find.byType(NavigationRail)).extended,
      isTrue,
    );

    tester.view.physicalSize = const Size(1440, 900);
    await tester.pumpAndSettle();
    expect(find.byType(NavigationDrawer), findsOneWidget);
  });

  testWidgets('compact navigation places extra destinations in more sheet', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    final values = <int>[];
    await tester.pumpWidget(
      odysseyTestApp(
        OdysseyAdaptiveScaffold(
          destinations: [
            ...destinations,
            const OdysseyDestination(label: '设置', icon: Icon(Icons.settings)),
            const OdysseyDestination(
              label: '帮助',
              icon: Icon(Icons.help_outline),
            ),
            const OdysseyDestination(
              label: '关于',
              icon: Icon(Icons.info_outline),
            ),
          ],
          selectedIndex: 0,
          onDestinationSelected: values.add,
          body: const SizedBox(),
        ),
      ),
    );
    await tester.tap(find.text('更多'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('关于'));
    await tester.pumpAndSettle();
    expect(values, [5]);
  });
}
