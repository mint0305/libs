import { type UploadProps as AntdUploadProps, Upload as AntUpload } from "antd";
import type { BaseComponentProps } from "../../types";

export interface UploadProps extends BaseComponentProps {
  /** 发到后台的文件参数名 */
  name?: string;
  /** 上传的地址 */
  action?: AntdUploadProps["action"];
  /** 是否支持多选文件 */
  multiple?: boolean;
  /** 接受上传的文件类型 */
  accept?: string;
  /** 上传文件前的钩子 */
  beforeUpload?: AntdUploadProps["beforeUpload"];
  /** 上传文件状态改变时的回调 */
  onChange?: AntdUploadProps["onChange"];
  /** 点击移除文件时的回调 */
  onRemove?: AntdUploadProps["onRemove"];
  /** 已经上传的文件列表 (受控) */
  fileList?: AntdUploadProps["fileList"];
  /** 限制上传数量 */
  maxCount?: number;
  /** 上传列表的内建样式 */
  listType?: AntdUploadProps["listType"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 设置上传的请求头部 */
  headers?: AntdUploadProps["headers"];
  /** 上传所需参数或返回上传参数的函数 */
  data?: AntdUploadProps["data"];
  /** 通过覆盖默认的上传行为，可以自定义自己的上传实现 */
  customRequest?: AntdUploadProps["customRequest"];
  /** 是否展示文件列表 */
  showUploadList?: AntdUploadProps["showUploadList"];
  /** 预览文件时的回调 */
  onPreview?: AntdUploadProps["onPreview"];
}

export const Upload = (props: UploadProps) => {
  return <AntUpload {...(props as AntdUploadProps)} />;
};

Upload.Dragger = (props: UploadProps) => {
  return <AntUpload.Dragger {...(props as AntdUploadProps)} />;
};
