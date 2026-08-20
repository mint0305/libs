import { defineComponent } from "vue";

export const StyleProvider = defineComponent({
  name: "StyleProvider",
  setup(_, { slots }) {
    return () => slots.default?.();
  },
});
