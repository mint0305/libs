import { App } from "antd";
import { ConfigProviderAdapter, type ConfigProviderAdapterProps } from "./adapters";

export type ConfigProviderProps = ConfigProviderAdapterProps;
export const ConfigProvider = ({ children, ...props }: ConfigProviderProps) => (
  <ConfigProviderAdapter {...props}>
    <App message={{ maxCount: 3, duration: 3, top: 60 }} notification={{ top: 60, placement: "topRight", maxCount: 5, duration: 4.5 }}>
      {children}
    </App>
  </ConfigProviderAdapter>
);
