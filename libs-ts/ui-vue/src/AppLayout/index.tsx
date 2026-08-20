import { defineComponent } from "vue";

export const AppLayout = defineComponent({
  name: "AppLayout",
  setup(_, { slots }) {
    return () => <div class="ui-app-layout">{slots.default?.()}</div>;
  },
});
