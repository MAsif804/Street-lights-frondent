import * as React from "react";

import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type ColumnDef<T> = {
    key?: (keyof T) | string;
    id?: string;
    header: React.ReactNode;
    className?: string;
    cell?: (row: T) => React.ReactNode;
    onCellClick?: (row: T) => void;
};

interface DataTableProps<T> {
    data: T[];
    columns: ColumnDef<T>[];
    containerClassName?: string;
    tableClassName?: string;
    emptyState?: React.ReactNode;
    onRowClick?: (row: T) => void;
}

export function DataTable<T>({
    data,
    columns,
    containerClassName,
    tableClassName,
    emptyState,
    onRowClick,
}: DataTableProps<T>) {
    return (
        <div className={cn("border border-[#E5EAEE] rounded-[8px] w-full overflow-x-auto ", containerClassName)}>
            <Table className={tableClassName}>
                <TableHeader className="h-[48px]  bg-[#F8F9FA]">
                    <TableRow className="h-[48px] w-full">
                        {columns.map((col, idx) => (
                            <TableHead
                                key={String(col.key ?? col.id ?? idx)}
                                className={cn(
                                    "px-[24px]  py-[16px] whitespace-nowrap font-roboto text-[14px] leading-[24px] font-medium uppercase not-italic text-black",
                                    col.className
                                )}
                            >
                                {col.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data && data.length > 0 ? (
                        data.map((row, rowIndex) => (
                            <TableRow
                                key={rowIndex}
                                onClick={() => onRowClick?.(row)}
                                className="group h-[48px] w-full max-w-fit"
                            >
                                {columns.map((col, colIndex) => (
                                    <TableCell
                                        key={String(col.key ?? col.id ?? colIndex)}
                                        className="px-[24px] whitespace-nowrap py-[16px] font-roboto text-[14px] leading-[24px] font-medium not-italic"
                                        onClick={col.onCellClick ? () => col.onCellClick?.(row) : undefined}
                                    >
                                        {col.cell
                                            ? col.cell(row)
                                            : col.key
                                                ? String(((row as any)?.[col.key] as unknown as string | number | boolean | null | undefined) ?? "")
                                                : ""}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="relative h-[200px]">
                                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                                    {emptyState ?? (
                                        <span className="text-[16px] font-normal leading-[16px] text-[#3F4A53] opacity-90">
                                            Nothing to show
                                        </span>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

