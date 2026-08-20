import { describe, expect, it } from "vitest";
import type { DrawerAdapterProps } from "../adapters/DrawerAdapter";
import type { useConfirmAdapterProps } from "../adapters/hooks/useConfirmAdapter";
import type { ModalAdapterProps } from "../adapters/ModalAdapter";
import type { TableAdapterProps } from "../adapters/TableAdapter";

describe("Adapter type contracts", () => {
  it("DrawerAdapterProps has required fields", () => {
    const props: DrawerAdapterProps = {
      open: true,
      onClose: () => {},
      onAnimationEnd: () => {},
    };
    expect(props.open).toBe(true);
  });

  it("DrawerAdapterProps accepts optional fields", () => {
    const props: DrawerAdapterProps = {
      open: false,
      onClose: () => {},
      onAnimationEnd: () => {},
      title: "Title",
      extra: null,
      children: null,
      maskClosable: true,
      width: 800,
    };
    expect(props.width).toBe(800);
  });

  it("ModalAdapterProps has required fields", () => {
    const props: ModalAdapterProps = {
      open: true,
      onClose: () => {},
      onAnimationEnd: () => {},
    };
    expect(props.open).toBe(true);
  });

  it("ModalAdapterProps supports additional modal-specific props", () => {
    const props: ModalAdapterProps = {
      open: true,
      onClose: () => {},
      onAnimationEnd: () => {},
      onOk: () => {},
      footer: null,
      closable: false,
      confirmLoading: true,
    };
    expect(props.confirmLoading).toBe(true);
  });

  it("TableAdapterProps supports generic type parameter", () => {
    type Row = { id: string; name: string };
    const props: TableAdapterProps<Row> = {
      columns: [{ title: "Name", dataIndex: "name" }],
      dataSource: [{ id: "1", name: "test" }],
    };
    expect(props.dataSource).toHaveLength(1);
  });

  it("useConfirmAdapterProps accepts modal function props", () => {
    const props: useConfirmAdapterProps = {
      title: "Confirm",
      content: "Are you sure?",
    };
    expect(props.title).toBe("Confirm");
  });
});
