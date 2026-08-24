import 'package:flutter/material.dart';

@immutable
class OdysseySpacing extends ThemeExtension<OdysseySpacing> {
  const OdysseySpacing({
    this.xxs = 2,
    this.xs = 4,
    this.sm = 8,
    this.md = 16,
    this.lg = 24,
    this.xl = 32,
    this.xxl = 48,
  });

  final double xxs, xs, sm, md, lg, xl, xxl;

  @override
  OdysseySpacing copyWith({
    double? xxs,
    double? xs,
    double? sm,
    double? md,
    double? lg,
    double? xl,
    double? xxl,
  }) => OdysseySpacing(
    xxs: xxs ?? this.xxs,
    xs: xs ?? this.xs,
    sm: sm ?? this.sm,
    md: md ?? this.md,
    lg: lg ?? this.lg,
    xl: xl ?? this.xl,
    xxl: xxl ?? this.xxl,
  );

  @override
  OdysseySpacing lerp(covariant OdysseySpacing? other, double t) {
    if (other == null) return this;
    return OdysseySpacing(
      xxs: _lerp(xxs, other.xxs, t),
      xs: _lerp(xs, other.xs, t),
      sm: _lerp(sm, other.sm, t),
      md: _lerp(md, other.md, t),
      lg: _lerp(lg, other.lg, t),
      xl: _lerp(xl, other.xl, t),
      xxl: _lerp(xxl, other.xxl, t),
    );
  }
}

@immutable
class OdysseyRadii extends ThemeExtension<OdysseyRadii> {
  const OdysseyRadii({
    this.sm = 8,
    this.md = 12,
    this.lg = 20,
    this.pill = 999,
  });
  final double sm, md, lg, pill;

  @override
  OdysseyRadii copyWith({double? sm, double? md, double? lg, double? pill}) =>
      OdysseyRadii(
        sm: sm ?? this.sm,
        md: md ?? this.md,
        lg: lg ?? this.lg,
        pill: pill ?? this.pill,
      );

  @override
  OdysseyRadii lerp(covariant OdysseyRadii? other, double t) {
    if (other == null) return this;
    return OdysseyRadii(
      sm: _lerp(sm, other.sm, t),
      md: _lerp(md, other.md, t),
      lg: _lerp(lg, other.lg, t),
      pill: _lerp(pill, other.pill, t),
    );
  }
}

@immutable
class OdysseyElevation extends ThemeExtension<OdysseyElevation> {
  const OdysseyElevation({this.rest = 0, this.raised = 1, this.overlay = 6});
  final double rest, raised, overlay;

  @override
  OdysseyElevation copyWith({double? rest, double? raised, double? overlay}) =>
      OdysseyElevation(
        rest: rest ?? this.rest,
        raised: raised ?? this.raised,
        overlay: overlay ?? this.overlay,
      );

  @override
  OdysseyElevation lerp(covariant OdysseyElevation? other, double t) {
    if (other == null) return this;
    return OdysseyElevation(
      rest: _lerp(rest, other.rest, t),
      raised: _lerp(raised, other.raised, t),
      overlay: _lerp(overlay, other.overlay, t),
    );
  }
}

@immutable
class OdysseyMotion extends ThemeExtension<OdysseyMotion> {
  const OdysseyMotion({
    this.fast = const Duration(milliseconds: 120),
    this.medium = const Duration(milliseconds: 240),
    this.slow = const Duration(milliseconds: 400),
    this.curve = Curves.easeOutCubic,
  });
  final Duration fast, medium, slow;
  final Curve curve;

  @override
  OdysseyMotion copyWith({
    Duration? fast,
    Duration? medium,
    Duration? slow,
    Curve? curve,
  }) => OdysseyMotion(
    fast: fast ?? this.fast,
    medium: medium ?? this.medium,
    slow: slow ?? this.slow,
    curve: curve ?? this.curve,
  );

  @override
  OdysseyMotion lerp(covariant OdysseyMotion? other, double t) {
    if (other == null) return this;
    return OdysseyMotion(
      fast: _durationLerp(fast, other.fast, t),
      medium: _durationLerp(medium, other.medium, t),
      slow: _durationLerp(slow, other.slow, t),
      curve: t < .5 ? curve : other.curve,
    );
  }
}

double _lerp(double a, double b, double t) => a + (b - a) * t;
Duration _durationLerp(Duration a, Duration b, double t) => Duration(
  microseconds: _lerp(
    a.inMicroseconds.toDouble(),
    b.inMicroseconds.toDouble(),
    t,
  ).round(),
);
