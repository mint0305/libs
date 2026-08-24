import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

import '../support.dart';

void main() {
  testWidgets('compact menu opens as a bottom sheet and selects an item', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    String? selected;
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          body: OdysseyAdaptiveMenu<String>(
            items: const [
              OdysseyMenuItem(value: 'profile', label: '个人资料'),
              OdysseyMenuItem(value: 'logout', label: '退出登录'),
            ],
            onSelected: (value) => selected = value,
            child: const Text('账户'),
          ),
        ),
      ),
    );

    await tester.tap(find.text('账户'));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsOneWidget);

    await tester.tap(find.text('退出登录'));
    await tester.pumpAndSettle();
    expect(selected, 'logout');
  });

  testWidgets('compact toolbar keeps priority action and overflows the rest', (
    tester,
  ) async {
    await setSurfaceSize(tester, 390);
    await tester.pumpWidget(
      odysseyTestApp(
        Scaffold(
          appBar: OdysseyAdaptiveToolbar(
            title: const Text('会员'),
            actions: [
              OdysseyToolbarAction(
                label: '搜索',
                icon: const Icon(Icons.search),
                onPressed: () {},
                priority: 10,
              ),
              OdysseyToolbarAction(
                label: '筛选',
                icon: const Icon(Icons.filter_alt),
                onPressed: () {},
              ),
              OdysseyToolbarAction(
                label: '导出',
                icon: const Icon(Icons.download),
                onPressed: () {},
              ),
            ],
          ),
        ),
      ),
    );

    expect(find.byIcon(Icons.search), findsOneWidget);
    expect(find.byType(PopupMenuButton<int>), findsOneWidget);
    expect(find.byIcon(Icons.filter_alt), findsNothing);
  });
}
