import { DownloadOutlined } from "@ant-design/icons";
import { useTranslation } from "@libs/i18n";
import { Button } from "antd";

export interface ExcelExportButtonProps {
  loading?: boolean;
  onClick?: () => void;
  label?: string;
}

export const ExcelExportButton = ({ loading = false, onClick, label: _label }: ExcelExportButtonProps) => {
  const { t } = useTranslation();
  const label = _label ?? t("ui:excel.export");
  return (
    <Button icon={<DownloadOutlined />} loading={loading} onClick={onClick}>
      {label}
    </Button>
  );
};
