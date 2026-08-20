import { memo } from "react";
import type { SpaceAdapterProps, SpaceCompactAdapterProps } from "../adapters/SpaceAdapter";
import { SpaceAdapter, SpaceCompactAdapter } from "../adapters/SpaceAdapter";

export type SpaceProps = SpaceAdapterProps;

const SpaceBase = memo((props: SpaceProps) => {
  return <SpaceAdapter {...props} />;
});

SpaceBase.displayName = "Space";

export type SpaceCompactProps = SpaceCompactAdapterProps;

const Compact = memo((props: SpaceCompactProps) => {
  return <SpaceCompactAdapter {...props} />;
});

Compact.displayName = "Space.Compact";

export const Space = Object.assign(SpaceBase, {
  Compact,
});
