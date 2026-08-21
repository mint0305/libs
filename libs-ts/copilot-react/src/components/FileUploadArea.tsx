import type { UploadedFile } from "@ai-copilot/core";
import { Button, Image, Upload } from "@libs/ui";
import { UploadOutlined } from "@libs/ui/icons";
import "./FileUploadArea.css";

interface FileUploadAreaProps {
  files: UploadedFile[];
  onAddFiles: (files: File[]) => void;
  onRemove: (fileId: string) => void;
  accept?: string;
  maxFiles?: number;
}

export function FileUploadArea({ files, onAddFiles, onRemove, accept, maxFiles = 5 }: FileUploadAreaProps) {
  const handleBeforeUpload = (_file: File, fileList: File[]) => {
    onAddFiles(fileList);
    return false; // 阻止自动上传，由 Store 处理
  };

  if (files.length === 0) {
    return (
      <Upload beforeUpload={handleBeforeUpload} multiple accept={accept} maxCount={maxFiles} showUploadList={false}>
        <Button icon={<UploadOutlined />}>添加文件</Button>
      </Upload>
    );
  }

  return (
    <div className="file-upload-area">
      {files.map((file) => (
        <div key={file.id} className={`upload-file ${file.status}`}>
          {file.previewUrl && <Image src={file.previewUrl} alt="" width={28} height={28} preview={false} className="upload-preview" />}
          <span className="upload-name">{file.name}</span>
          {file.status === "uploading" && <span className="upload-spinner" />}
          {file.status === "error" && <span className="upload-error">上传失败</span>}
          <button type="button" className="upload-remove" onClick={() => onRemove(file.id)}>
            ×
          </button>
        </div>
      ))}
      {files.length < maxFiles && (
        <Upload beforeUpload={handleBeforeUpload} multiple accept={accept} maxCount={maxFiles - files.length} showUploadList={false}>
          <Button type="dashed" size="small">
            + 添加文件
          </Button>
        </Upload>
      )}
    </div>
  );
}
