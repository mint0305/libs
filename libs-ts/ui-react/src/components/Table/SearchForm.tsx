import { DownOutlined, RetweetOutlined, SearchOutlined, UpOutlined } from "@ant-design/icons";
import { useTranslation } from "@libs/i18n";
import type { AnyObject } from "@libs/utilities";
import { Button, Col, Space } from "antd";
import { createStyles } from "antd-style";
import type { FormInstanceAdaptor } from "../../adapters/hooks/useFormAdapter";
import { columnToSpanMap, Form } from "../Form";
import type { TableColumnType } from "./types";

const useStyles = createStyles(({ css, token }) => ({
  form: css`
    margin-top: ${token.margin}px;
  `,
  actions: css`
    margin-left: ${token.marginXS}px;
  `,
}));

interface SearchFormProps<T extends AnyObject = AnyObject> {
  columns: TableColumnType<T>[];
  onSearch: (values: T) => void;
  onReset: () => void;
  form: FormInstanceAdaptor<T>;
  loading?: boolean;
  collapsed?: boolean;
  collapsible?: boolean;
  onToggleCollapse?: () => void;
}

export const SearchForm = <T extends AnyObject = AnyObject>({
  columns,
  onSearch,
  onReset,
  form,
  loading = false,
  collapsed = false,
  collapsible = false,
  onToggleCollapse,
}: SearchFormProps<T>) => {
  const { t } = useTranslation();
  const { styles } = useStyles();

  return (
    <Form<T>
      form={form}
      onFinish={onSearch}
      columns={3}
      labelColSpan={8}
      className={styles.form}
      fields={columns.map((col) => {
        const searchConfig = typeof col.search === "object" ? col.search : undefined;
        return {
          type: searchConfig?.valueType ?? col.valueType,
          name: col.dataIndex as string,
          label: searchConfig?.label ?? (col.title as string),
          placeholder: searchConfig?.placeholder,
          options: searchConfig?.options,
          showSearch: searchConfig?.showSearch as boolean | undefined,
          fieldProps: searchConfig?.fieldProps as AnyObject | undefined,
          hidden: collapsed,
        };
      })}
    >
      <Col span={columnToSpanMap.get(4)}>
        <Form.Item>
          <Space className={styles.actions}>
            <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading}>
              {t("ui:table.search")}
            </Button>
            <Button onClick={onReset} loading={loading} icon={<RetweetOutlined />}>
              {t("ui:table.reset")}
            </Button>
            {collapsible && (
              <Button type="link" onClick={onToggleCollapse} icon={collapsed ? <DownOutlined /> : <UpOutlined />} size="small">
                {collapsed ? t("ui:table.expand") : t("ui:table.collapse")}
              </Button>
            )}
          </Space>
        </Form.Item>
      </Col>
    </Form>
  );
};
