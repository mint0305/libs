import 'package:flutter/material.dart';

import '../theme.dart';

@immutable
class OdysseyToolbarAction {
  const OdysseyToolbarAction({
    required this.label,
    required this.icon,
    required this.onPressed,
    this.priority = 0,
  });
  final String label;
  final Widget icon;
  final VoidCallback? onPressed;
  final int priority;
}

class OdysseyAdaptiveToolbar extends StatelessWidget
    implements PreferredSizeWidget {
  const OdysseyAdaptiveToolbar({
    super.key,
    required this.title,
    this.actions = const [],
    this.leading,
    this.bottom,
  });
  final Widget title;
  final List<OdysseyToolbarAction> actions;
  final Widget? leading;
  final PreferredSizeWidget? bottom;

  @override
  Size get preferredSize =>
      Size.fromHeight(kToolbarHeight + (bottom?.preferredSize.height ?? 0));

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final sorted = [...actions]
        ..sort((a, b) => b.priority.compareTo(a.priority));
      final visibleCount = switch (constraints.maxWidth) {
        < 600 => 1,
        < 840 => 2,
        _ => sorted.length,
      };
      final visible = sorted.take(visibleCount).toList();
      final overflow = sorted.skip(visibleCount).toList();
      return AppBar(
        leading: leading,
        title: title,
        bottom: bottom,
        actions: [
          for (final action in visible)
            IconButton(
              tooltip: action.label,
              onPressed: action.onPressed,
              icon: action.icon,
            ),
          if (overflow.isNotEmpty)
            PopupMenuButton<int>(
              tooltip: '更多操作',
              onSelected: (index) => overflow[index].onPressed?.call(),
              itemBuilder: (context) => [
                for (var index = 0; index < overflow.length; index++)
                  PopupMenuItem(
                    value: index,
                    enabled: overflow[index].onPressed != null,
                    child: Row(
                      children: [
                        overflow[index].icon,
                        SizedBox(width: context.spacing.sm),
                        Text(overflow[index].label),
                      ],
                    ),
                  ),
              ],
            ),
        ],
      );
    },
  );
}
