import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import { defineComponent, type PropType } from "vue";

export const ConfigProvider = defineComponent({
  name: "ConfigProvider",
  props: {
    locale: {
      type: Object as PropType<typeof zhCn>,
      default: () => zhCn,
    },
    size: {
      type: String as PropType<"large" | "default" | "small">,
      default: "default",
    },
    zIndex: {
      type: Number,
      default: undefined,
    },
    namespace: {
      type: String,
      default: "el",
    },
  },
  setup(props, { slots }) {
    return () => (
      <ElConfigProvider locale={props.locale} size={props.size} zIndex={props.zIndex} namespace={props.namespace}>
        {slots.default?.()}
      </ElConfigProvider>
    );
  },
});

export type ConfigProviderProps = InstanceType<typeof ConfigProvider>["$props"];
