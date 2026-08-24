import 'package:flutter/widgets.dart';

class OdysseyShortcutScope extends StatelessWidget {
  const OdysseyShortcutScope({
    super.key,
    required this.shortcuts,
    required this.actions,
    required this.child,
    this.autofocus = false,
  });
  final Map<ShortcutActivator, Intent> shortcuts;
  final Map<Type, Action<Intent>> actions;
  final Widget child;
  final bool autofocus;

  @override
  Widget build(BuildContext context) => Shortcuts(
    shortcuts: shortcuts,
    child: Actions(
      actions: actions,
      child: Focus(autofocus: autofocus, child: child),
    ),
  );
}
