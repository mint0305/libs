import { SearchOutlined } from "@ant-design/icons";
import { useTranslation } from "@libs/i18n";
import { Button, Input } from "antd";
import { createStyles } from "antd-style";

const useStyles = createStyles(({ css }) => ({
  input: css`
    width: 24em;
  `,
}));

interface SingleSearchProps {
  onSearch: (value: string) => void;
  loading?: boolean;
  placeholder?: string;
}

export const SingleSearch = ({ onSearch, loading = false, placeholder }: SingleSearchProps) => {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <Input.Search
      className={styles.input}
      placeholder={placeholder}
      enterButton={
        <Button icon={<SearchOutlined />} loading={loading}>
          {t("ui:table.search")}
        </Button>
      }
      allowClear
      onSearch={onSearch}
    />
  );
};
