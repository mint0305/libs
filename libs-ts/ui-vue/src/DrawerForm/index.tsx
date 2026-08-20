import { defineComponent } from "vue";

export const DrawerForm = defineComponent({
  name: "DrawerForm",
  setup(_, { slots }) {
    return () => <div class="ui-drawer-form">{slots.default?.()}</div>;
  },
});
