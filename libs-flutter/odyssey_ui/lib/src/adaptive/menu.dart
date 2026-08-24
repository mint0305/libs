import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';

@immutable
class OdysseyMenuItem<T> {
  const OdysseyMenuItem({
    required this.value,
    required this.label,
    this.icon,
    this.enabled = true,
    this.shortcutLabel,
  });
  final T value;
  final String label;
  final Widget? icon;
  final bool enabled;
  final String? shortcutLabel;
}

class OdysseyAdaptiveMenu<T> extends StatelessWidget {
  const OdysseyAdaptiveMenu({
    super.key,
    required this.items,
    required this.onSelected,
    required this.child,
    this.tooltip,
  });
  final List<OdysseyMenuItem<T>> items;
  final ValueChanged<T> onSelected;
  final Widget child;
  final String? tooltip;

  @override
  Widget build(BuildContext context) {
    if (context.odysseyWindowClass == OdysseyWindowClass.compact) {
      return Tooltip(
        message: tooltip ?? '',
        child: InkWell(onTap: () => _showCompact(context), child: child),
      );
    }
    return MenuAnchor(
      menuChildren: items
          .map(
            (item) => MenuItemButton(
              leadingIcon: item.icon,
              trailingIcon: item.shortcutLabel == null
                  ? null
                  : Text(item.shortcutLabel!),
              onPressed: item.enabled ? () => onSelected(item.value) : null,
              child: Text(item.label),
            ),
          )
          .toList(),
      builder: (context, controller, child) => Tooltip(
        message: tooltip ?? '',
        child: InkWell(onTap: controller.open, child: this.child),
      ),
    );
  }

  Future<void> _showCompact(BuildContext context) async {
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
                trailing: item.shortcutLabel == null
                    ? null
                    : Text(item.shortcutLabel!),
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
}
