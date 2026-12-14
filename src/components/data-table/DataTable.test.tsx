import { fireEvent, render, screen } from "@testing-library/react";
import type { ColumnDef } from "@tanstack/react-table";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable";

interface Row {
  id: number;
  name: string;
}

const rows: Row[] = [{ id: 1, name: "First warehouse" }];

describe("DataTable row navigation", () => {
  it("activates a row on click and keyboard input", () => {
    const onRowClick = vi.fn();
    const columns: ColumnDef<Row>[] = [
      { accessorKey: "name", header: "Name" },
    ];

    render(
      <DataTable data={rows} columns={columns} onRowClick={onRowClick} />,
    );

    const row = screen.getByRole("row", { name: /First warehouse/ });
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: "Enter" });

    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });

  it("does not navigate when an action button inside the row is clicked", () => {
    const onRowClick = vi.fn();
    const columns: ColumnDef<Row>[] = [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <button type="button" aria-label="Edit row">
            {row.original.name}
          </button>
        ),
      },
    ];

    render(
      <DataTable data={rows} columns={columns} onRowClick={onRowClick} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit row" }));

    expect(onRowClick).not.toHaveBeenCalled();
  });
});
