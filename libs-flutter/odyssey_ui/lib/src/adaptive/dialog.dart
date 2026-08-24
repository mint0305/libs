import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';
import '../theme.dart';

enum OdysseyDialogKind { confirmation, form, immersive }

class OdysseyAdaptiveDialog extends StatelessWidget {
  const OdysseyAdaptiveDialog({
    super.key,
    required this.title,
    required this.content,
    this.actions = const [],
    this.kind = OdysseyDialogKind.confirmation,
    this.maxWidth = 560,
  });
  final Widget title, content;
  final List<Widget> actions;
  final OdysseyDialogKind kind;
  final double maxWidth;

  @override
  Widget build(BuildContext context) {
    final fullscreen =
        context.odysseyWindowClass == OdysseyWindowClass.compact &&
        kind != OdysseyDialogKind.confirmation;
    if (!fullscreen) {
      return AlertDialog(
        title: title,
        content: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: maxWidth),
          child: content,
        ),
        actions: actions,
      );
    }
    return Dialog.fullscreen(
      child: Scaffold(
        appBar: AppBar(
          leading: IconButton(
            tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
            onPressed: () => Navigator.maybePop(context),
            icon: const Icon(Icons.close),
          ),
          title: title,
          actions: actions,
        ),
        body: SafeArea(
          child: SingleChildScrollView(
            padding: EdgeInsets.all(context.spacing.lg),
            child: content,
          ),
        ),
      ),
    );
  }
}

Future<T?> showOdysseyAdaptiveDialog<T>({
  required BuildContext context,
  required WidgetBuilder builder,
  bool barrierDismissible = true,
}) => showDialog<T>(
  context: context,
  barrierDismissible: barrierDismissible,
  builder: builder,
);
