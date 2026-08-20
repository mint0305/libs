import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { AnyObject } from "@libs/utilities";
import type React from "react";
import { Table } from "../Table/Table";
import type { TableColumnType, TableProps } from "../Table/types";
import { useSortableTable } from "../Table/useSortableTable";

interface SortableTableRowProps extends Omit<TableProps<AnyObject>, "columns" | "data" | "onChange" | "dataSource"> {
  dataSource?: AnyObject[];
  onDragSortEnd?: (beforeIndex: number, afterIndex: number, newDataSource: unknown[]) => void;
  columns: TableColumnType[];
}

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  "data-row-key": string;
}

const SortableRow: React.FC<Readonly<RowProps>> = (props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props["data-row-key"],
  });

  const style: React.CSSProperties = {
    ...props.style,
    transform: CSS.Translate.toString(transform),
    transition,
    cursor: "move",
    ...(isDragging ? { position: "relative", zIndex: 9999 } : {}),
  };

  return <tr {...props} ref={setNodeRef} style={style} {...attributes} {...listeners} />;
};

export const SortableTableRow: React.FC<SortableTableRowProps> = ({ dataSource = [], loading, onDragSortEnd, columns = [], rowKey = "key", ...restProps }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
  );

  const { rowKeys, handleDragEnd } = useSortableTable({
    dataSource,
    rowKey: (rowKey as string | number | ((record: unknown, index?: number) => React.Key)) || undefined,
    onDragSortEnd,
  });

  // 从 restProps 中排除可能冲突的属性
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { title, ...tableProps } = restProps;

  return (
    <DndContext sensors={sensors} modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
      <SortableContext items={rowKeys} strategy={verticalListSortingStrategy}>
        <Table
          components={{
            body: {
              row: (props: RowProps) => <SortableRow {...props} />,
            },
          }}
          rowKey={rowKey}
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          {...tableProps}
        />
      </SortableContext>
    </DndContext>
  );
};
