"use client";
import {
  AllCommunityModule,
  type ColDef,
  type ColGroupDef,
  ModuleRegistry,
  themeQuartz,
} from "ag-grid-community";
import { AgGridReact } from "ag-grid-react"; // React Data Grid Component
import { useCallback, useEffect, useState } from "react";
import { getColor } from "shared/utils";
import "./table.css";
import type { IUser } from "entities/user";

const myTheme = themeQuartz.withParams({
  borderColor: getColor("--color-bunker-500"),
  textColor: "white",
  headerColumnBorder: "none",
  headerColumnResizeHandleWidth: "none",
  wrapperBorderRadius: 16,
  headerBackgroundColor: getColor("--color-bunker-600"),
  headerFontWeight: "700",
  backgroundColor: getColor("--color-background-400"),
  rowHoverColor: getColor("--color-bunker-500"),
  selectedRowBackgroundColor: "var(--primary-300)",
  fontFamily: "inherit",
  oddRowBackgroundColor: "var(--neutral-75)",
  rangeSelectionBorderColor: "var(--color-bunker-500)",
});

// Register all Community features
ModuleRegistry.registerModules([AllCommunityModule]);

interface TableProps {
  url: string;
  columnDefs: (ColDef | ColGroupDef)[] | null;
}

export const Table = (props: TableProps) => {
  const [loading, setLoading] = useState<boolean | undefined>();
  // Row Data: The data to be displayed.
  const [rowData, setRowData] = useState<IUser[] | undefined>();

  // Column Definitions: Defines the columns to be displayed.
  const [colDefs] = useState(props.columnDefs);

  const fetchUsers = useCallback(async () => {
    const data = await fetch(`${props.url}`);
    const result = await data.json();
    setRowData(result.users);
  }, [props.url]);

  useEffect(() => {
    setLoading(true);
    fetchUsers().finally(() => setLoading(false));
  }, [fetchUsers, props.url]);

  if (!colDefs) return null;

  return (
    <div className="w-full h-full flex flex-col">
      <AgGridReact
        rowData={rowData}
        columnDefs={colDefs}
        loading={loading}
        theme={myTheme}
      />
    </div>
  );
};
