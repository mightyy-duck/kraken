/**
 * Exports a JavaScript object or array to a downloadable JSON file.
 * @param data - The data object/array to export
 * @param fileName - Desired filename (default: 'download')
 * @param pretty - If true (default), formats JSON with indentation. If false, minifies it.
 */
import * as XLSX from "xlsx";

import { getTimestamp } from "@/utils/date";

interface ExportJSONProps {
  data: unknown;
  fileName?: string;
  pretty?: boolean;
}

interface ExportCSVProps {
  data: unknown;
  fileName: string;
}

interface ExportXLSXProps {
  data: any[];
  fileName?: string;
  sheetName?: string;
}

/**
 * Exports a JavaScript object or array to a downloadable JSON file.
 * * @param data - The data object/array to export
 * @param fileName - Desired filename (default: 'download')
 * @param pretty - If true (default), formats JSON with indentation. If false, minifies it.
 */
export const exportToJson = ({
  data,
  fileName = "download",
  pretty = true,
}: ExportJSONProps) => {
  try {
    // 1. Serialize the data
    const jsonString = pretty
      ? JSON.stringify(data, null, 2)
      : JSON.stringify(data);

    // 2. Create a Blob (Binary Large Object)
    const blob = new Blob([jsonString], {
      type: "application/json;charset=utf-8",
    });

    // 3. Create a temporary URL for the Blob
    const url = URL.createObjectURL(blob);

    // 4. Create an invisible anchor tag to trigger the download
    const link = document.createElement("a");

    link.href = url;

    // 5. Generate filename with timestamp
    // Remove extension if present to avoid "file.json-2024....json"
    const baseName = fileName.replace(/\.json$/i, "");
    const timestamp = getTimestamp();

    link.download = `${baseName}-${timestamp}.json`;

    // 6. Append, Click, Remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 7. Revoke the URL to free up memory
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error("Failed to export JSON:", error);

    return false;
  }
};

/**
 * Exports an array of objects to a downloadable CSV file.
 * @param data - Array of objects (e.g., [{name: "A", val: 1}, ...])
 * @param fileName - Desired filename (default: 'download')
 */
export const exportToCsv = ({
  data,
  fileName = "download",
}: ExportCSVProps) => {
  try {
    if (!Array.isArray(data) || data.length === 0) {
      console.warn("Export CSV: Data is empty or not an array");

      return false;
    }

    // 1. Generate CSV Headers from the first object
    const headers = Object.keys(data[0]);

    // 2. Generate CSV Rows
    const csvRows = [
      headers.join(","), // Header Row
      ...data.map((row) => {
        return headers
          .map((fieldName) => {
            // Handle null/undefined safely
            const value =
              row[fieldName] === null || row[fieldName] === undefined
                ? ""
                : row[fieldName];
            const stringValue = String(value);

            // Escape quotes (" -> "") and wrap in quotes if value contains comma, newline, or quotes
            const needsQuotes =
              stringValue.includes(",") ||
              stringValue.includes("\n") ||
              stringValue.includes('"');

            return needsQuotes
              ? `"${stringValue.replace(/"/g, '""')}"`
              : stringValue;
          })
          .join(",");
      }),
    ];

    const csvString = csvRows.join("\n");

    // 3. Create Blob
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });

    // 4. Create URL
    const url = URL.createObjectURL(blob);

    // 5. Trigger Download
    const link = document.createElement("a");

    link.href = url;

    // Generate filename with timestamp
    // Remove extension if present to avoid "file.csv-2024....csv"
    const baseName = fileName.replace(/\.csv$/i, "");
    const timestamp = getTimestamp();

    link.download = `${baseName}-${timestamp}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 6. Cleanup
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error("Failed to export CSV:", error);

    return false;
  }
};

/**
 * Exports an array of objects to a downloadable .xlsx file.
 * Aimed at professional, enterprise-level data handling.
 */
export const exportToXlsx = ({
  data,
  fileName = "download",
  sheetName = "Data",
}: ExportXLSXProps) => {
  try {
    if (!Array.isArray(data) || data.length === 0) {
      console.warn("Export XLSX: Data is empty or not an array ⚠️");

      return false;
    }

    // 1. Create a new Worksheet from the JSON data
    // This automatically handles headers and data types (dates, numbers, etc.)
    const worksheet = XLSX.utils.json_to_sheet(data);

    // 2. Create a new Workbook (the actual file)
    const workbook = XLSX.utils.book_new();

    // 3. Append the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    // 4. Generate the binary XLSX data
    // 'write' creates a buffer. 'type: array' is best for Blob creation
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // 5. Create Blob and Trigger Download
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    // Clean up filename and add timestamp
    const baseName = fileName.replace(/\.xlsx$/i, "");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-"); // Example timestamp logic

    link.href = url;
    link.download = `${baseName}-${timestamp}.xlsx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 6. Cleanup
    URL.revokeObjectURL(url);

    return true;
  } catch (error) {
    console.error("❌ Failed to export XLSX:", error);

    return false;
  }
};
