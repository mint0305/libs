import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';

typedef OdysseyActionChildBuilder = Widget Function(
  BuildContext context,
  bool focused,
  bool hovered,
);

class OdysseyActionRegion extends StatefulWidget {
  const OdysseyActionRegion({
    super.key,
    required this.builder,
    required this.onActivate,
    this.enabled = true,
    this.autofocus = false,
    this.semanticLabel,
  });
  final OdysseyActionChildBuilder builder;
  final VoidCallback onActivate;
  final bool enabled, autofocus;
  final String? semanticLabel;

  @override
  State<OdysseyActionRegion> createState() => _OdysseyActionRegionState();
}

class _OdysseyActionRegionState extends State<OdysseyActionRegion> {
  bool focused = false, hovered = false;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    enabled: widget.enabled,
    label: widget.semanticLabel,
    onTap: widget.enabled ? widget.onActivate : null,
    child: FocusableActionDetector(
      enabled: widget.enabled,
      autofocus: widget.autofocus,
      mouseCursor: widget.enabled
          ? SystemMouseCursors.click
          : SystemMouseCursors.basic,
      onShowFocusHighlight: (value) => setState(() => focused = value),
      onShowHoverHighlight: (value) => setState(() => hovered = value),
      shortcuts: const {
        SingleActivator(LogicalKeyboardKey.enter): ActivateIntent(),
        SingleActivator(LogicalKeyboardKey.space): ActivateIntent(),
      },
      actions: {
        ActivateIntent: CallbackAction<ActivateIntent>(
          onInvoke: (_) {
            widget.onActivate();
            return null;
          },
        ),
      },
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: widget.enabled ? widget.onActivate : null,
        child: AnimatedContainer(
          duration: MediaQuery.disableAnimationsOf(context)
              ? Duration.zero
              : context.motion.fast,
          decoration: focused
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(context.radii.sm),
                  border: Border.all(
                    color: Theme.of(context).colorScheme.primary,
                    width: 2,
                  ),
                )
              : null,
          child: widget.builder(context, focused, hovered),
        ),
      ),
    ),
  );
}
