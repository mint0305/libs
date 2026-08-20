import { defineComponent } from "vue";

export const PageContainer = defineComponent({
  name: "PageContainer",
  props: {
    title: String,
  },
  setup(props, { slots }) {
    return () => (
      <div class="ui-page-container">
        {props.title && <h2 class="ui-page-title">{props.title}</h2>}
        {slots.default?.()}
      </div>
    );
  },
});
