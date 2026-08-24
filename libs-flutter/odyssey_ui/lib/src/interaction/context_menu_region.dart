import 'package:flutter/material.dart';

import '../adaptive/menu.dart';
import '../theme.dart';

class OdysseyContextMenuRegion<T> extends StatelessWidget {
  const OdysseyContextMenuRegion({
    super.key,
    required this.items,
    required this.onSelected,
    required this.child,
  });
  final List<OdysseyMenuItem<T>> items;
  final ValueChanged<T> onSelected;
  final Widget child;

  @override
  Widget build(BuildContext context) => GestureDetector(
    behavior: HitTestBehavior.deferToChild,
    onLongPress: () => _showTouch(context),
    onSecondaryTapDown: (details) =>
        _showDesktop(context, details.globalPosition),
    child: child,
  );

  Future<void> _showTouch(BuildContext context) async {
    final selected = await showModalBottomSheet<T>(
      context: context,
      showDragHandle: true,
      useSafeArea: true,
      builder: (context) => ListView(
        shrinkWrap: true,
        children: items
            .map(
              (item) => ListTile(
                enabled: item.enabled,
                leading: item.icon,
                title: Text(item.label),
                onTap: item.enabled
                    ? () => Navigator.pop(context, item.value)
                    : null,
              ),
            )
            .toList(),
      ),
    );
    if (selected != null) onSelected(selected);
  }

  Future<void> _showDesktop(BuildContext context, Offset position) async {
    final overlay =
        Overlay.of(context).context.findRenderObject()! as RenderBox;
    final selected = await showMenu<T>(
      context: context,
      position: RelativeRect.fromRect(
        Rect.fromLTWH(position.dx, position.dy, 0, 0),
        Offset.zero & overlay.size,
      ),
      items: items
          .map(
            (item) => PopupMenuItem<T>(
              value: item.value,
              enabled: item.enabled,
              child: Row(
                children: [
                  if (item.icon != null) ...[
                    item.icon!,
                    SizedBox(width: context.spacing.sm),
                  ],
                  Expanded(child: Text(item.label)),
                  if (item.shortcutLabel != null) Text(item.shortcutLabel!),
                ],
              ),
            ),
          )
          .toList(),
    );
    if (selected != null) onSelected(selected);
  }
}
