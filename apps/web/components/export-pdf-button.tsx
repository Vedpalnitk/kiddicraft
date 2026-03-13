"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { CartoonButton } from "./cartoon-card";
import { PdfReportLayout } from "./pdf-report-layout";
import type { Child, GrowthRecord, SchoolReport, ArtWork, Milestone } from "@/lib/types";

interface ExportPdfButtonProps {
  child: Child;
  growthRecords: GrowthRecord[];
  schoolReports: SchoolReport[];
  artworks: ArtWork[];
  milestones: Milestone[];
}

export function ExportPdfButton({
  child,
  growthRecords,
  schoolReports,
  artworks,
  milestones,
}: ExportPdfButtonProps) {
  const [showPrint, setShowPrint] = useState(false);

  const handleExport = () => {
    setShowPrint(true);
    // Give React time to render the hidden print layout
    setTimeout(() => {
      window.print();
      setTimeout(() => setShowPrint(false), 500);
    }, 200);
  };

  return (
    <>
      <CartoonButton color="stone" onClick={handleExport}>
        <span className="flex items-center gap-2">
          <FileDown className="h-4 w-4" />
          Export PDF
        </span>
      </CartoonButton>

      {showPrint && (
        <PdfReportLayout
          child={child}
          growthRecords={growthRecords}
          schoolReports={schoolReports}
          artworks={artworks}
          milestones={milestones}
        />
      )}
    </>
  );
}
