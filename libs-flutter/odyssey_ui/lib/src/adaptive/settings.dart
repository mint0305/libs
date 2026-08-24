import 'package:flutter/material.dart';

import '../layout/breakpoints.dart';
import '../theme.dart';

@immutable
class OdysseySettingsSection {
  const OdysseySettingsSection({
    required this.title,
    required this.content,
    this.icon,
  });
  final String title;
  final Widget content;
  final Widget? icon;
}

class OdysseyAdaptiveSettings extends StatefulWidget {
  const OdysseyAdaptiveSettings({
    super.key,
    required this.sections,
    this.initialIndex = 0,
  }) : assert(sections.length > 0);
  final List<OdysseySettingsSection> sections;
  final int initialIndex;

  @override
  State<OdysseyAdaptiveSettings> createState() =>
      _OdysseyAdaptiveSettingsState();
}

class _OdysseyAdaptiveSettingsState extends State<OdysseyAdaptiveSettings> {
  late int selected;

  @override
  void initState() {
    super.initState();
    selected = widget.initialIndex.clamp(0, widget.sections.length - 1);
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      if (constraints.maxWidth < OdysseyBreakpoints.expanded) {
        return ListView(
          padding: EdgeInsets.all(context.spacing.md),
          children: [
            for (final section in widget.sections) ...[
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: section.icon,
                title: Text(
                  section.title,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              section.content,
              SizedBox(height: context.spacing.lg),
            ],
          ],
        );
      }
      return Row(
        children: [
          SizedBox(
            width: 280,
            child: ListView.builder(
              padding: EdgeInsets.all(context.spacing.sm),
              itemCount: widget.sections.length,
              itemBuilder: (context, index) => ListTile(
                selected: selected == index,
                leading: widget.sections[index].icon,
                title: Text(widget.sections[index].title),
                onTap: () => setState(() => selected = index),
              ),
            ),
          ),
          const VerticalDivider(width: 1),
          Expanded(
            child: SingleChildScrollView(
              padding: EdgeInsets.all(context.spacing.lg),
              child: widget.sections[selected].content,
            ),
          ),
        ],
      );
    },
  );
}
