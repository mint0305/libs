import { Flex } from "@libs/ui";
import type { ReactNode } from "react";

interface AppMainProps {
  children: ReactNode;
  colorBgContainer?: string;
  borderRadiusLG?: number;
}

export const AppMain = ({ children, colorBgContainer, borderRadiusLG }: AppMainProps) => {
  return (
    <Flex
      style={{
        padding: 24,
        margin: 0,
        minHeight: 280,
        background: colorBgContainer,
        borderRadius: borderRadiusLG,
        flexGrow: 1,
        height: "100%",
        overflow: "auto",
        overflowY: "scroll",
      }}
    >
      {children}
    </Flex>
  );
};
