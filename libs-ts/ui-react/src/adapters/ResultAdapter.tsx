import { Result as AntResult } from "antd";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export type ResultStatusType = "success" | "error" | "info" | "warning" | "404" | "403" | "500";

export interface ResultAdapterProps extends BaseComponentProps {
  status: ResultStatusType;
  title?: ReactNode;
  subTitle?: ReactNode;
  extra?: ReactNode;
}

export const ResultAdapter = (props: ResultAdapterProps) => <AntResult {...props} />;
