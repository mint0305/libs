import { useTranslation } from "@libs/i18n";
import { Button, Tooltip } from "@libs/ui";
import { CompressOutlined, ExpandOutlined } from "@libs/ui/icons";
import { useAppTheme } from "./context";

export const ThemeModeToggle = () => {
  const { t } = useTranslation();
  const { compact, toggleCompact } = useAppTheme();

  const tooltip = compact ? t("starter:theme.compact.close") : t("starter:theme.compact.open");

  return (
    <Button.Group>
      <Tooltip title={tooltip}>
        <Button icon={compact ? <ExpandOutlined /> : <CompressOutlined />} aria-label={tooltip} onClick={toggleCompact} />
      </Tooltip>
    </Button.Group>
  );
};
