import { type ButtonProps, ElButton } from "element-plus";
import { defineComponent } from "vue";

export const Button = ElButton;
export type { ButtonProps };

export const SmallButton = defineComponent({
  name: "SmallButton",
  props: {
    size: {
      type: String,
      default: "small",
    },
  },
  setup(_props, { slots, attrs }) {
    return () => (
      <ElButton {...attrs} size="small">
        {slots.default?.()}
      </ElButton>
    );
  },
});

export const LinkButton = defineComponent({
  name: "LinkButton",
  setup(_props, { slots, attrs }) {
    return () => (
      <ElButton {...attrs} size="small" type="primary" link>
        {slots.default?.()}
      </ElButton>
    );
  },
});
