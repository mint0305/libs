import { ConfigProvider as AntConfigProvider } from "antd";
import type { ThemeConfig } from "antd/es/config-provider";
import type {
  AlertConfig,
  ButtonConfig,
  CardConfig,
  ColorPickerConfig,
  ComponentStyleConfig,
  DatePickerConfig,
  DropdownConfig,
  InputConfig,
  InputNumberConfig,
  ModalConfig,
  PopoverConfig,
  ProgressConfig,
  RadioConfig,
  SegmentedConfig,
  SelectConfig,
  SwitchStyleConfig,
  TooltipConfig,
  WaveConfig,
} from "antd/es/config-provider/context";
import type { SizeType } from "antd/es/config-provider/SizeContext";
import type { Locale } from "antd/es/locale";
import zhCN from "antd/es/locale/zh_CN";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface ConfigProviderAdapterProps extends BaseComponentProps {
  theme?: ThemeConfig;
  locale?: Locale;
  componentSize?: SizeType;
  prefixCls?: string;
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement | ShadowRoot;
  renderEmpty?: (componentName?: string) => ReactNode;
  alert?: AlertConfig;
  app?: ComponentStyleConfig;
  button?: ButtonConfig;
  card?: CardConfig;
  colorPicker?: ColorPickerConfig;
  datePicker?: DatePickerConfig;
  dropdown?: DropdownConfig;
  input?: InputConfig;
  inputNumber?: InputNumberConfig;
  modal?: ModalConfig;
  popover?: PopoverConfig;
  progress?: ProgressConfig;
  radio?: RadioConfig;
  segmented?: SegmentedConfig;
  select?: SelectConfig;
  switch?: SwitchStyleConfig;
  tooltip?: TooltipConfig;
  wave?: WaveConfig;
}

export const ConfigProviderAdapter = ({ locale = zhCN, ...props }: ConfigProviderAdapterProps) => <AntConfigProvider locale={locale} {...props} />;
