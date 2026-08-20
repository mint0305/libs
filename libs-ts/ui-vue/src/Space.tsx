import { defineComponent, type PropType } from "vue";

export const Space = defineComponent({
  name: "Space",
  props: {
    direction: {
      type: String as PropType<"horizontal" | "vertical">,
      default: "horizontal",
    },
    size: {
      type: [String, Number, Array] as PropType<"small" | "default" | "large" | number | [number, number]>,
      default: "default",
    },
    wrap: {
      type: Boolean,
      default: false,
    },
    align: {
      type: String as PropType<"start" | "end" | "center" | "baseline">,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const getGap = (): string => {
      if (typeof props.size === "number") return `${props.size}px`;
      if (Array.isArray(props.size)) return `${props.size[0]}px ${props.size[1]}px`;
      const sizeMap: Record<string, string> = { small: "8px", default: "12px", large: "16px" };
      return sizeMap[props.size] || "12px";
    };

    return () => (
      <div
        style={{
          display: "inline-flex",
          flexDirection: props.direction === "vertical" ? "column" : "row",
          gap: getGap(),
          flexWrap: props.wrap ? "wrap" : "nowrap",
          alignItems: props.align,
        }}
      >
        {slots.default?.()}
      </div>
    );
  },
});

export type SpaceProps = InstanceType<typeof Space>["$props"];
