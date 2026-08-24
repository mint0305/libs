import 'package:flutter_test/flutter_test.dart';
import 'package:odyssey_ui/odyssey_ui.dart';

void main() {
  test('theme installs all Odyssey design token extensions', () {
    final theme = OdysseyThemeData.light();

    expect(theme.extension<OdysseySpacing>(), isNotNull);
    expect(theme.extension<OdysseyRadii>(), isNotNull);
    expect(theme.extension<OdysseyElevation>(), isNotNull);
    expect(theme.extension<OdysseyMotion>(), isNotNull);
    expect(theme.useMaterial3, isTrue);
  });
}
