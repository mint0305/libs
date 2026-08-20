import { DragOutlined } from "@ant-design/icons";
import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { AnyObject } from "@libs/utilities";
import { createStyles } from "antd-style";
import React from "react";
import { Table } from "../Table/Table";
import type { TableColumnType, TableProps } from "../Table/types";
import { useSortableTable } from "../Table/useSortableTable";

const useStyles = createStyles(({ css, token }) => ({
  dragIcon: css`
    margin-right: ${token.marginXS}px;
    color: ${token.colorTextQuaternary};
  `,
}));

interface SortableTableHandlerProps extends Omit<TableProps<AnyObject>, "columns" | "data" | "onChange" | "dataSource"> {
  dataSource?: AnyObject[];
  dragSortKey: string;
  onDragSortEnd?: (beforeIndex: number, afterIndex: number, newDataSource: unknown[]) => void;
  columns: TableColumnType[];
}

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  "data-row-key": string;
}

interface SortableHandlerRowProps extends RowProps {
  dragSortKey: string;
}

const SortableHandlerRow: React.FC<Readonly<SortableHandlerRowProps>> = ({ dragSortKey, children, ...props }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props["data-row-key"],
  });
  const { styles } = useStyles();

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: "relative", zIndex: 9999 } : {}),
  };

  return (
    <tr {...props} ref={setNodeRef} style={style}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === "td") {
          const tdProps = child.props as React.TdHTMLAttributes<HTMLTableCellElement> & {
            "data-column-key"?: string;
          };
          const columnKey = tdProps["data-column-key"];
          const tdStyle = (tdProps.style || {}) as React.CSSProperties;

          if (columnKey === dragSortKey) {
            return (
              <td
                {...tdProps}
                style={{
                  ...tdStyle,
                  cursor: "move",
                  touchAction: "none",
                }}
                {...attributes}
                {...listeners}
              >
                <DragOutlined className={styles.dragIcon} />
                {tdProps.children}
              </td>
            );
          }
        }
        return child;
      })}
    </tr>
  );
};

export const SortableTableHandler: React.FC<SortableTableHandlerProps> = ({
  dataSource = [],
  loading,
  dragSortKey,
  onDragSortEnd,
  columns = [],
  rowKey = "key",
  ...restProps
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const { rowKeys, handleDragEnd } = useSortableTable({
    dataSource,
    rowKey: (rowKey as string | number | ((record: unknown, index?: number) => React.Key)) || undefined,
    onDragSortEnd,
  });

  // 处理列配置，为手柄列添加标识
  const processedColumns = React.useMemo(() => {
    return columns.map((col) => {
      const existingOnCell = col.onCell;
      return {
        ...col,
        onCell: (record: unknown, index?: number) => {
          const baseCellProps = existingOnCell
            ? typeof existingOnCell === "function"
              ? existingOnCell(record as Record<string, unknown>, index)
              : existingOnCell
            : {};
          return {
            ...(baseCellProps as Record<string, unknown>),
            "data-column-key": col.dataIndex || col.key,
          };
        },
      };
    }) as TableColumnType[];
  }, [columns]);

  // 从 restProps 中排除可能冲突的属性
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { title, ...tableProps } = restProps;

  return (
    <DndContext sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
      <SortableContext items={rowKeys} strategy={verticalListSortingStrategy}>
        <Table
          components={{
            body: {
              row: (props: RowProps) => <SortableHandlerRow {...props} dragSortKey={dragSortKey} />,
            },
          }}
          rowKey={rowKey}
          columns={processedColumns}
          dataSource={dataSource}
          loading={loading}
          {...tableProps}
        />
      </SortableContext>
    </DndContext>
  );
};
