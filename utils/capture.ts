import { toPng, toJpeg, toSvg } from "html-to-image";
import { Options } from "html-to-image/lib/types";
import { jsPDF } from "jspdf";

import { getTimestamp } from "@/utils/date";
// 1. Define valid formats for strong typing
export type ExportFormat = "png" | "jpeg" | "svg" | "pdf";

type CaptureToolFn = (node: HTMLElement, options?: Options) => Promise<string>;

export const captureElement = async (
  element: HTMLElement | null,
  fileName: string = "capture",
  extension: ExportFormat = "png",
  bgColor: string | undefined = undefined,
) => {
  if (!element) return;
  // 2.1 Enhance from SVG to PDF

  // 2.2. Map formats to functions
  const captureTools: Record<ExportFormat, CaptureToolFn> = {
    png: toPng,
    jpeg: toJpeg,
    svg: toSvg,
    pdf: toSvg,
  };

  try {
    // 3. Configure options based on format
    const options: Options = {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: bgColor,
      style: { margin: "0" },
    };

    // ❗ CRITICAL FOR JPEG:
    // JPEGs don't support transparency. Without this, transparent backgrounds
    // turn pitch black. We force white background for JPEGs.
    if (extension === "jpeg" && !options.backgroundColor) {
      options.backgroundColor = "#ffffff";
    }

    if (extension === "pdf") {
      options.pixelRatio = 3.125;
    }

    // 4. Generate the image
    const dataURL = await captureTools[extension](element, options);

    // Generate filename with timestamp
    const timestamp = getTimestamp();

    if (extension !== "pdf") {
      // 5. Download logic
      const link = document.createElement("a");

      link.href = dataURL;

      link.download = `${fileName}-${timestamp}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return true;
    } else {
      // 2. Prepare PDF dimensions
      const width = element.offsetWidth;
      const height = element.offsetHeight;

      // Create PDF (unit 'pt' is 1/72 inch, useful for math)
      const pdf = new jsPDF({
        orientation: width > height ? "l" : "p",
        unit: "pt",
        format: [width, height],
      });

      // 3. Add the image to the PDF
      // Even though it's a dataURL from toSvg, it's a high-res snapshot
      pdf.addImage(dataURL, "SVG", 0, 0, width, height);

      pdf.save(`${fileName}-${timestamp}.pdf`);

      return;
    }
  } catch (error) {
    console.error("Capture failed:", error);
    throw error;
  }
};
