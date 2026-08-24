import 'package:flutter/material.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

void main() => runApp(const GalleryApp());

class GalleryApp extends StatefulWidget {
  const GalleryApp({super.key});
  @override
  State<GalleryApp> createState() => _GalleryAppState();
}

class _GalleryAppState extends State<GalleryApp> {
  ThemeMode mode = ThemeMode.system;
  int selected = 0;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Odyssey UI Gallery',
    debugShowCheckedModeBanner: false,
    theme: OdysseyThemeData.light(),
    darkTheme: OdysseyThemeData.dark(),
    themeMode: mode,
    home: OdysseyAdaptiveScaffold(
      selectedIndex: selected,
      onDestinationSelected: (value) => setState(() => selected = value),
      title: const Text('Odyssey UI'),
      navigationHeader: const Padding(
        padding: EdgeInsets.all(16),
        child: FlutterLogo(size: 40),
      ),
      destinations: const [
        OdysseyDestination(
          label: '概览',
          icon: Icon(Icons.dashboard_outlined),
          selectedIcon: Icon(Icons.dashboard),
        ),
        OdysseyDestination(
          label: '自适应组件',
          icon: Icon(Icons.devices_outlined),
          selectedIcon: Icon(Icons.devices),
        ),
        OdysseyDestination(
          label: '设置',
          icon: Icon(Icons.settings_outlined),
          selectedIcon: Icon(Icons.settings),
        ),
      ],
      body: IndexedStack(
        index: selected,
        children: [
          const _Overview(),
          const _AdaptiveComponents(),
          OdysseyAdaptiveSettings(
            sections: [
              OdysseySettingsSection(
                title: '外观',
                icon: const Icon(Icons.palette_outlined),
                content: SwitchListTile(
                  title: const Text('深色模式'),
                  value: mode == ThemeMode.dark,
                  onChanged: (value) => setState(
                    () => mode = value ? ThemeMode.dark : ThemeMode.light,
                  ),
                ),
              ),
              const OdysseySettingsSection(
                title: '交互',
                icon: Icon(Icons.keyboard_outlined),
                content: ListTile(title: Text('键盘、鼠标、触摸与焦点均使用 Flutter 原生交互语义')),
              ),
            ],
          ),
        ],
      ),
    ),
  );
}

class _Overview extends StatelessWidget {
  const _Overview();
  @override
  Widget build(BuildContext context) => Center(
    child: ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 720),
      child: ListView(
        padding: EdgeInsets.all(context.spacing.lg),
        children: [
          Text('自适应应用底座', style: Theme.of(context).textTheme.headlineMedium),
          SizedBox(height: context.spacing.md),
          const Text(
            '拖动窗口宽度，导航会在 NavigationBar、NavigationRail、扩展 Rail 和常驻 Drawer 之间切换。',
          ),
        ],
      ),
    ),
  );
}

class _AdaptiveComponents extends StatelessWidget {
  const _AdaptiveComponents();
  @override
  Widget build(BuildContext context) => ListView(
    padding: EdgeInsets.all(context.spacing.lg),
    children: [
      Wrap(
        spacing: context.spacing.sm,
        runSpacing: context.spacing.sm,
        children: [
          FilledButton(
            onPressed: () => showOdysseyAdaptiveDialog<void>(
              context: context,
              builder: (_) => OdysseyAdaptiveDialog(
                kind: OdysseyDialogKind.form,
                title: const Text('自适应表单'),
                content: const TextField(
                  decoration: InputDecoration(labelText: '名称'),
                ),
                actions: [
                  FilledButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('完成'),
                  ),
                ],
              ),
            ),
            child: const Text('Dialog'),
          ),
          OutlinedButton(
            onPressed: () => showOdysseyAdaptiveSheet<void>(
              context: context,
              builder: (context) => const Center(child: Text('自适应 Sheet')),
            ),
            child: const Text('Sheet'),
          ),
          OdysseyAdaptiveMenu<String>(
            items: const [
              OdysseyMenuItem(
                value: 'edit',
                label: '编辑',
                icon: Icon(Icons.edit_outlined),
              ),
              OdysseyMenuItem(
                value: 'delete',
                label: '删除',
                icon: Icon(Icons.delete_outline),
              ),
            ],
            onSelected: (_) {},
            child: const Padding(
              padding: EdgeInsets.all(12),
              child: Text('Menu'),
            ),
          ),
        ],
      ),
    ],
  );
}
