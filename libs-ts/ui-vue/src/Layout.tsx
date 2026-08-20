import { defineComponent } from "vue";

export const Layout = defineComponent({
  name: "Layout",
  setup(_, { slots }) {
    return () => <div class="ui-layout">{slots.default?.()}</div>;
  },
});

export const LayoutHeader = defineComponent({
  name: "LayoutHeader",
  setup(_, { slots }) {
    return () => <header class="ui-layout-header">{slots.default?.()}</header>;
  },
});

export const LayoutContent = defineComponent({
  name: "LayoutContent",
  setup(_, { slots }) {
    return () => <main class="ui-layout-content">{slots.default?.()}</main>;
  },
});

export const LayoutSider = defineComponent({
  name: "LayoutSider",
  setup(_, { slots }) {
    return () => <aside class="ui-layout-sider">{slots.default?.()}</aside>;
  },
});

export const LayoutFooter = defineComponent({
  name: "LayoutFooter",
  setup(_, { slots }) {
    return () => <footer class="ui-layout-footer">{slots.default?.()}</footer>;
  },
});
