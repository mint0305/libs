import { ElText } from "element-plus";
import { computed, defineComponent, type PropType, type VNode } from "vue";

export type TextColor = "error" | "default" | "warning" | "success" | "primary" | "info";

export interface FilledTextProps {
  children?: VNode | string;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  textAlign?: "left" | "center" | "right";
  icon?: VNode;
}

export const FilledText = defineComponent({
  name: "FilledText",
  props: {
    color: String,
    fontSize: Number,
    fontWeight: Number,
    textAlign: String as PropType<"left" | "center" | "right">,
    icon: Object as PropType<VNode>,
  },
  setup(props, { slots }) {
    return () => (
      <ElText
        style={{
          color: props.color,
          fontSize: props.fontSize ? `${props.fontSize}px` : undefined,
          fontWeight: props.fontWeight,
          textAlign: props.textAlign,
          width: "100%",
          height: "100%",
          display: "inline-block",
        }}
      >
        {props.icon}
        {slots.default?.()}
      </ElText>
    );
  },
});

export interface TextProps {
  children?: VNode | string;
  color?: TextColor;
  icon?: VNode;
  link?: boolean;
  onClick?: () => void;
}

export const Text = defineComponent({
  name: "Text",
  props: {
    color: String as PropType<TextColor>,
    icon: Object as PropType<VNode>,
    link: Boolean,
    onClick: Function as PropType<() => void>,
  },
  setup(props, { slots }) {
    const colorMap: Record<TextColor, string> = {
      error: "var(--el-color-danger)",
      default: "var(--el-text-color-regular)",
      success: "var(--el-color-success)",
      warning: "var(--el-color-warning)",
      primary: "var(--el-color-primary)",
      info: "var(--el-color-info)",
    };

    const textColor = computed(() => (props.color ? colorMap[props.color] : undefined));

    // biome-ignore lint/suspicious/noExplicitAny: Workaround for missing onClick prop in ElText types
    const Component = ElText as any;

    return () => (
      <Component
        type={props.link ? undefined : (props.color as "danger" | "success" | "warning" | "primary" | "info")}
        style={props.link ? { color: textColor.value, cursor: "pointer" } : undefined}
        onClick={props.onClick}
        tag={props.link ? "a" : "span"}
      >
        {props.icon}
        {slots.default?.()}
      </Component>
    );
  },
});
