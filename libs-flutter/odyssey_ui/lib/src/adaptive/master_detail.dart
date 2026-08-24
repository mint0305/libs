import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';

class OdysseyAdaptiveMasterDetail extends StatelessWidget {
  const OdysseyAdaptiveMasterDetail({
    super.key,
    required this.list,
    required this.detail,
    required this.hasSelection,
    required this.onCloseDetail,
    this.detailTitle = '详情',
    this.placeholder,
    this.listWidth = 360,
  });
  final Widget list, detail;
  final bool hasSelection;
  final VoidCallback onCloseDetail;
  final String detailTitle;
  final Widget? placeholder;
  final double listWidth;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      if (constraints.maxWidth < OdysseyBreakpoints.expanded) {
        if (!hasSelection) return list;
        return Column(
          children: [
            Material(
              color: Theme.of(context).colorScheme.surface,
              child: ListTile(
                leading: BackButton(onPressed: onCloseDetail),
                title: Text(detailTitle),
              ),
            ),
            const Divider(height: 1),
            Expanded(child: detail),
          ],
        );
      }
      return Row(
        children: [
          SizedBox(width: listWidth, child: list),
          const VerticalDivider(width: 1),
          Expanded(
            child: hasSelection
                ? detail
                : placeholder ?? const Center(child: Text('请选择一项查看详情')),
          ),
        ],
      );
    },
  );
}
