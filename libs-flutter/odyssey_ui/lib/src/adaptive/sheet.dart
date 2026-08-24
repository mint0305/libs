import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';
import '../theme.dart';

Future<T?> showOdysseyAdaptiveSheet<T>({
  required BuildContext context,
  required WidgetBuilder builder,
  bool isDismissible = true,
  double maxWidth = 480,
}) {
  if (context.odysseyWindowClass == OdysseyWindowClass.compact) {
    return showModalBottomSheet<T>(
      context: context,
      isDismissible: isDismissible,
      isScrollControlled: true,
      showDragHandle: true,
      useSafeArea: true,
      builder: builder,
    );
  }
  return showGeneralDialog<T>(
    context: context,
    barrierDismissible: isDismissible,
    barrierLabel: MaterialLocalizations.of(context).modalBarrierDismissLabel,
    barrierColor: Colors.black54,
    transitionDuration: MediaQuery.disableAnimationsOf(context)
        ? Duration.zero
        : context.motion.medium,
    pageBuilder: (context, animation, secondaryAnimation) => Align(
      alignment: AlignmentDirectional.centerEnd,
      child: SafeArea(
        child: Material(
          elevation: context.elevation.overlay,
          color: Theme.of(context).colorScheme.surface,
          child: SizedBox(
            width: maxWidth,
            height: double.infinity,
            child: builder(context),
          ),
        ),
      ),
    ),
    transitionBuilder: (context, animation, secondaryAnimation, child) =>
        SlideTransition(
          position: Tween(begin: const Offset(1, 0), end: Offset.zero).animate(
            CurvedAnimation(parent: animation, curve: context.motion.curve),
          ),
          child: child,
        ),
  );
}
