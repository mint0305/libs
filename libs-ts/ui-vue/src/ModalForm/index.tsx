import { defineComponent } from "vue";

export const ModalForm = defineComponent({
  name: "ModalForm",
  setup(_, { slots }) {
    return () => <div class="ui-modal-form">{slots.default?.()}</div>;
  },
});
