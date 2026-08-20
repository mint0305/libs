import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Table } from "../Table";

// Mock TableAdapter
vi.mock("../../../adapters/TableAdapter", () => {
  const TableAdapterMock = ({
    compact,
    dataSource,
    columns,
    pagination,
  }: {
    compact?: boolean;
    dataSource?: unknown[];
    columns?: unknown[];
    pagination?: unknown;
  }) => {
    return (
      <div data-testid="table-adapter" data-compact={String(!!compact)}>
        <div data-testid="table-pagination">{pagination === false ? "disabled" : "enabled"}</div>
        <div data-testid="table-columns-count">{columns?.length ?? 0}</div>
        <div data-testid="table-rows-count">{dataSource?.length ?? 0}</div>
      </div>
    );
  };
  return { TableAdapter: TableAdapterMock };
});

// Mock WithTableCard to pass through
vi.mock("../WithTableCard", () => ({
  WithTableCard: ({ children }: { children?: React.ReactNode }) => <div data-testid="table-card">{children}</div>,
}));

describe("Table", () => {
  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Age", dataIndex: "age" },
  ];

  it("renders with static dataSource (uncontrolled)", () => {
    const data = [{ key: "1", name: "Alice", age: 30 }];
    render(<Table columns={columns} dataSource={data} />);
    expect(screen.getByTestId("table-adapter")).toBeInTheDocument();
    expect(screen.getByTestId("table-rows-count").textContent).toBe("1");
    expect(screen.getByTestId("table-pagination").textContent).toBe("disabled");
  });

  it("enables pagination in controlled mode with data", () => {
    const data = {
      content: [{ key: "1", name: "Alice", age: 30 }],
      totalElements: 50,
      pageIndex: 1,
      pageSize: 10,
    };
    const onChange = vi.fn();
    render(<Table columns={columns} data={data} onChange={onChange} />);
    expect(screen.getByTestId("table-pagination").textContent).toBe("enabled");
  });

  it("disables pagination when controlled data has no pageIndex", () => {
    const data = {
      content: [{ key: "1", name: "Alice", age: 30 }],
      totalElements: 50,
    };
    const onChange = vi.fn();
    render(<Table columns={columns} data={data} onChange={onChange} />);
    expect(screen.getByTestId("table-pagination").textContent).toBe("disabled");
  });

  it("passes compact prop to adapter", () => {
    render(<Table columns={columns} dataSource={[]} compact />);
    expect(screen.getByTestId("table-adapter").getAttribute("data-compact")).toBe("true");
  });

  it("does not set compact by default", () => {
    render(<Table columns={columns} dataSource={[]} />);
    expect(screen.getByTestId("table-adapter").getAttribute("data-compact")).toBe("false");
  });
});
