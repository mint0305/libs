import { useTranslation } from "@libs/i18n";
import { message } from "@libs/ui";
import { useCallback, useState } from "react";

export interface UseExcelExportConfig {
  exportFn: () => Promise<Blob>;
  filename?: string;
}

export interface UseExcelExportReturn {
  handleExport: () => Promise<void>;
  exporting: boolean;
}

export function useExcelExport({ exportFn, filename = "export.xlsx" }: UseExcelExportConfig): UseExcelExportReturn {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      const blob = await exportFn();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      message.error(t("starter:export.failed"));
    } finally {
      setExporting(false);
    }
  }, [t, exportFn, filename]);

  return { handleExport, exporting };
}
