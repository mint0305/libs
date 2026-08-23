// biome-ignore-all lint/a11y/noLabelWithoutControl: Base UI controls render hidden form inputs inside these visible labels.
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckboxIndicator,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuTrigger,
  IconButton,
  Input,
  OdysseyProvider,
  Popover,
  PopoverContent,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
  RadioGroup,
  RadioGroupIndicator,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPortal,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
  Stack,
  Switch,
  SwitchThumb,
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipTrigger,
  useToast,
} from "@libs/odyssey-ui";
import type { ElementType } from "react";

export type DemoControl = { type: "boolean" } | { type: "text" } | { type: "select"; options: string[] };
export interface DemoDefinition {
  Component: ElementType;
  initialProps: Record<string, unknown>;
  controls: Record<string, DemoControl>;
  source: (props: Record<string, unknown>) => string;
}
const simple = (Component: ElementType, initialProps: Record<string, unknown>, controls: Record<string, DemoControl>, name: string): DemoDefinition => ({
  Component,
  controls,
  initialProps,
  source: (props) =>
    `<${name} ${Object.entries(props)
      .map(([key, value]) => (typeof value === "boolean" ? (value ? key : "") : `${key}=${JSON.stringify(value)}`))
      .filter(Boolean)
      .join(" ")} />`,
});
function ToastDemo() {
  const toast = useToast();
  return (
    <Button
      onClick={() =>
        toast.show({
          title: "保存成功",
          description: "内容已经同步。",
          tone: "accent",
        })
      }
    >
      显示通知
    </Button>
  );
}
function CheckboxDemo() {
  return (
    <label>
      <Checkbox>
        <CheckboxIndicator />
      </Checkbox>{" "}
      接收产品更新
    </label>
  );
}
function DropdownMenuDemo() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button>账户</Button>} />
      <DropdownMenuPortal>
        <DropdownMenuPositioner>
          <DropdownMenuContent>
            <DropdownMenuItem>个人资料</DropdownMenuItem>
            <DropdownMenuItem>退出登录</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPositioner>
      </DropdownMenuPortal>
    </DropdownMenu>
  );
}
function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="comfortable" aria-label="显示密度">
      <label>
        <RadioGroupItem value="comfortable">
          <RadioGroupIndicator />
        </RadioGroupItem>{" "}
        舒适
      </label>
      <label>
        <RadioGroupItem value="compact">
          <RadioGroupIndicator />
        </RadioGroupItem>{" "}
        紧凑
      </label>
    </RadioGroup>
  );
}
function SwitchDemo() {
  return (
    <label>
      <Switch>
        <SwitchThumb />
      </Switch>{" "}
      启用深色模式
    </label>
  );
}
function SelectDemo() {
  return (
    <Select>
      <SelectTrigger aria-label="城市" style={{ width: "8rem" }}>
        <SelectValue placeholder="选择城市" />
        <SelectIcon />
      </SelectTrigger>
      <SelectPortal>
        <SelectPositioner>
          <SelectContent>
            <SelectList>
              {[
                ["上海", "shanghai"],
                ["杭州", "hangzhou"],
                ["中国东部的一个很长的城市选项", "long-city"],
              ].map(([label, value]) => (
                <SelectItem key={value} value={value}>
                  <SelectItemIndicator />
                  <SelectItemText>{label}</SelectItemText>
                </SelectItem>
              ))}
            </SelectList>
          </SelectContent>
        </SelectPositioner>
      </SelectPortal>
    </Select>
  );
}
function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button>打开对话框</Button>} />
      <DialogContent>
        <DialogTitle>保存设置</DialogTitle>
        <DialogDescription>你可以随时回来修改。</DialogDescription>
        <p>确认后将保存当前设置。</p>
        <DialogFooter>
          <DialogClose render={<Button>取消</Button>} />
          <DialogClose render={<Button variant="solid">确定</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button>打开工作台设置</Button>} />
      <DrawerContent>
        <DrawerTitle>工作台设置</DrawerTitle>
        <DrawerBody>
          <SelectDemo />
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button>打开浮层</Button>} />
      <PopoverPortal>
        <PopoverPositioner>
          <PopoverContent>这里可以放置补充操作或内容。</PopoverContent>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  );
}
function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button>悬停或聚焦</Button>} />
        <TooltipPortal>
          <TooltipPositioner>
            <TooltipContent>这是一段辅助说明</TooltipContent>
          </TooltipPositioner>
        </TooltipPortal>
      </Tooltip>
    </TooltipProvider>
  );
}
function TabsDemo() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="项目">
        <TabsTab value="overview">概览</TabsTab>
        <TabsTab value="activity">动态</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="overview">项目概览内容</TabsPanel>
      <TabsPanel value="activity">最近动态内容</TabsPanel>
    </Tabs>
  );
}

export const demos: Record<string, DemoDefinition> = {
  button: simple(
    Button,
    {
      children: "开始探索",
      disabled: false,
      loading: false,
      size: "md",
      variant: "solid",
    },
    {
      disabled: { type: "boolean" },
      loading: { type: "boolean" },
      size: { type: "select", options: ["sm", "md", "lg"] },
      variant: { type: "select", options: ["solid", "outline", "soft", "ghost", "link"] },
    },
    "Button",
  ),
  iconButton: simple(IconButton, { "aria-label": "收藏", children: "★" }, {}, "IconButton"),
  card: {
    Component: () => (
      <Card style={{ maxWidth: "28rem" }}>
        <CardHeader>
          <CardTitle>设计工作区</CardTitle>
          <CardDescription>管理团队主题、组件与发布状态。</CardDescription>
          <CardAction>
            <Button size="sm" variant="ghost">
              设置
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>四个视觉预设共享同一套可访问组件 API。</CardContent>
        <CardFooter>
          <Button variant="solid">打开工作区</Button>
          <Button>查看变更</Button>
        </CardFooter>
      </Card>
    ),
    controls: {},
    initialProps: {},
    source: () => `<Card>\n  <CardHeader>…</CardHeader>\n  <CardContent>…</CardContent>\n  <CardFooter>…</CardFooter>\n</Card>`,
  },
  presetGallery: {
    Component: () => (
      <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit, minmax(15rem, 1fr))" }}>
        {(["default", "shadcn", "ant-design", "material-ui"] as const).map((preset) => (
          <OdysseyProvider key={preset} preset={preset} colorScheme="light">
            <Card>
              <CardHeader>
                <CardTitle>{preset}</CardTitle>
                <CardDescription>同一组件结构，不同视觉 recipe。</CardDescription>
              </CardHeader>
              <CardContent>
                <Input aria-label={`${preset} 邮箱`} placeholder="name@example.com" />
              </CardContent>
              <CardFooter>
                <Button variant="solid">继续</Button>
                <Button>取消</Button>
              </CardFooter>
            </Card>
          </OdysseyProvider>
        ))}
      </div>
    ),
    controls: {},
    initialProps: {},
    source: () => `<OdysseyProvider preset="shadcn">…</OdysseyProvider>`,
  },
  stack: simple(Stack, { children: "纵向排列的内容", gap: 4 }, { gap: { type: "select", options: ["1", "2", "3", "4", "6", "8"] } }, "Stack"),
  input: simple(Input, { placeholder: "输入昵称" }, { disabled: { type: "boolean" }, placeholder: { type: "text" } }, "Input"),
  textarea: simple(Textarea, { placeholder: "写下你的想法" }, { disabled: { type: "boolean" }, placeholder: { type: "text" } }, "Textarea"),
  checkbox: simple(CheckboxDemo, {}, {}, "CheckboxDemo"),
  radioGroup: simple(RadioGroupDemo, {}, {}, "RadioGroupDemo"),
  switch: simple(SwitchDemo, {}, {}, "SwitchDemo"),
  select: simple(SelectDemo, {}, {}, "SelectDemo"),
  dialog: simple(DialogDemo, {}, {}, "DialogDemo"),
  drawer: simple(DrawerDemo, {}, {}, "DrawerDemo"),
  popover: simple(PopoverDemo, {}, {}, "PopoverDemo"),
  dropdownMenu: simple(DropdownMenuDemo, {}, {}, "DropdownMenuDemo"),
  tooltip: simple(TooltipDemo, {}, {}, "TooltipDemo"),
  tabs: simple(TabsDemo, {}, {}, "TabsDemo"),
  toast: simple(ToastDemo, {}, {}, "ToastDemo"),
};
