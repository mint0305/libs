import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';
import '../theme.dart';

@immutable
class OdysseyDestination {
  const OdysseyDestination({
    required this.label,
    required this.icon,
    this.selectedIcon,
    this.tooltip,
  });
  final String label;
  final Widget icon;
  final Widget? selectedIcon;
  final String? tooltip;
}

class OdysseyAdaptiveScaffold extends StatelessWidget {
  const OdysseyAdaptiveScaffold({
    super.key,
    required this.destinations,
    required this.selectedIndex,
    required this.onDestinationSelected,
    required this.body,
    this.title,
    this.appBar,
    this.navigationHeader,
    this.navigationFooter,
    this.floatingActionButton,
  }) : assert(destinations.length >= 2);

  final List<OdysseyDestination> destinations;
  final int selectedIndex;
  final ValueChanged<int> onDestinationSelected;
  final Widget body;
  final Widget? title;
  final PreferredSizeWidget? appBar;
  final Widget? navigationHeader, navigationFooter, floatingActionButton;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final windowClass = OdysseyBreakpoints.fromWidth(constraints.maxWidth);
      final effectiveIndex = selectedIndex.clamp(0, destinations.length - 1);
      return switch (windowClass) {
        OdysseyWindowClass.compact => _compact(context, effectiveIndex),
        OdysseyWindowClass.medium => _rail(effectiveIndex, extended: false),
        OdysseyWindowClass.expanded => _rail(effectiveIndex, extended: true),
        OdysseyWindowClass.large ||
        OdysseyWindowClass.extraLarge => _drawer(effectiveIndex),
      };
    },
  );

  Widget _compact(BuildContext context, int effectiveIndex) {
    final hasOverflow = destinations.length > 5;
    final visible = hasOverflow ? destinations.take(4).toList() : destinations;
    final navigationIndex = hasOverflow && effectiveIndex >= 4
        ? 4
        : effectiveIndex;
    return Scaffold(
      appBar: appBar ?? (title == null ? null : AppBar(title: title)),
      body: body,
      floatingActionButton: floatingActionButton,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationIndex,
        onDestinationSelected: (index) {
          if (!hasOverflow || index < 4) {
            onDestinationSelected(index);
          } else {
            _showOverflow(context, effectiveIndex);
          }
        },
        destinations: [
          ...visible.map(_bottomDestination),
          if (hasOverflow)
            const NavigationDestination(
              icon: Icon(Icons.more_horiz),
              selectedIcon: Icon(Icons.more),
              label: '更多',
            ),
        ],
      ),
    );
  }

  Future<void> _showOverflow(BuildContext context, int effectiveIndex) async {
    final selected = await showModalBottomSheet<int>(
      context: context,
      showDragHandle: true,
      useSafeArea: true,
      builder: (context) => ListView(
        shrinkWrap: true,
        padding: EdgeInsets.only(bottom: context.spacing.md),
        children: [
          Padding(
            padding: EdgeInsets.fromLTRB(
              context.spacing.lg,
              0,
              context.spacing.lg,
              context.spacing.sm,
            ),
            child: Text('更多', style: Theme.of(context).textTheme.titleLarge),
          ),
          for (var index = 4; index < destinations.length; index++)
            ListTile(
              selected: effectiveIndex == index,
              leading: effectiveIndex == index
                  ? destinations[index].selectedIcon ?? destinations[index].icon
                  : destinations[index].icon,
              title: Text(destinations[index].label),
              onTap: () => Navigator.pop(context, index),
            ),
        ],
      ),
    );
    if (selected != null) onDestinationSelected(selected);
  }

  Widget _rail(int effectiveIndex, {required bool extended}) => Scaffold(
    appBar: appBar ?? (title == null ? null : AppBar(title: title)),
    floatingActionButton: floatingActionButton,
    body: Row(
      children: [
        NavigationRail(
          extended: extended,
          scrollable: true,
          selectedIndex: effectiveIndex,
          onDestinationSelected: onDestinationSelected,
          leading: navigationHeader,
          trailing: navigationFooter,
          labelType: extended ? null : NavigationRailLabelType.all,
          destinations: destinations
              .map(
                (item) => NavigationRailDestination(
                  icon: item.icon,
                  selectedIcon: item.selectedIcon,
                  label: Text(item.label),
                  padding: const EdgeInsets.symmetric(vertical: 2),
                ),
              )
              .toList(),
        ),
        const VerticalDivider(width: 1),
        Expanded(child: body),
      ],
    ),
  );

  Widget _drawer(int effectiveIndex) => Scaffold(
    appBar: appBar ?? (title == null ? null : AppBar(title: title)),
    floatingActionButton: floatingActionButton,
    body: Row(
      children: [
        SizedBox(
          width: 280,
          child: NavigationDrawer(
            selectedIndex: effectiveIndex,
            onDestinationSelected: onDestinationSelected,
            header: navigationHeader,
            footer: navigationFooter,
            children: destinations
                .map(
                  (item) => NavigationDrawerDestination(
                    icon: item.icon,
                    selectedIcon: item.selectedIcon,
                    label: Text(item.label),
                  ),
                )
                .toList(),
          ),
        ),
        const VerticalDivider(width: 1),
        Expanded(child: body),
      ],
    ),
  );

  NavigationDestination _bottomDestination(OdysseyDestination item) =>
      NavigationDestination(
        icon: item.icon,
        selectedIcon: item.selectedIcon,
        label: item.label,
        tooltip: item.tooltip,
      );
}
