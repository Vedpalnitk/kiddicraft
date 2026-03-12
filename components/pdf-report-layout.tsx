"use client";

import { createPortal } from "react-dom";
import type { Child, GrowthRecord, SchoolReport, ArtWork, Milestone } from "@/lib/types";
import { format, differenceInYears, differenceInMonths } from "date-fns";

interface PdfReportLayoutProps {
  child: Child;
  growthRecords: GrowthRecord[];
  schoolReports: SchoolReport[];
  artworks: ArtWork[];
  milestones: Milestone[];
}

function getAge(birthDate: string) {
  const birth = new Date(birthDate);
  const years = differenceInYears(new Date(), birth);
  const months = differenceInMonths(new Date(), birth) % 12;
  if (years === 0) return `${months} months`;
  if (months === 0) return `${years} years`;
  return `${years}y ${months}m`;
}

export function PdfReportLayout({
  child,
  growthRecords,
  schoolReports,
  artworks,
  milestones,
}: PdfReportLayoutProps) {
  const latestGrowth = growthRecords[0];

  return createPortal(
    <>
      <style>{`
        @media print {
          body > *:not(.print-report) { display: none !important; }
          .print-report { display: block !important; }
        }
      `}</style>

      <div className="print-report hidden print:block fixed inset-0 z-[100] bg-white text-black p-8 overflow-auto"
        style={{ fontFamily: "monospace", fontSize: "12px" }}
      >
        {/* Header */}
        <div style={{ borderBottom: "3px solid #4a3728", paddingBottom: 16, marginBottom: 24 }}>
          <h1 style={{ fontSize: 28, fontWeight: "bold", color: "#4a3728", margin: 0 }}>
            KiddiCraft Report
          </h1>
          <p style={{ color: "#666", marginTop: 4 }}>
            Generated {format(new Date(), "MMMM d, yyyy")}
          </p>
        </div>

        {/* Child Info */}
        <div style={{ marginBottom: 24, padding: 16, background: "#f5f0eb", border: "2px solid #d4c4b0" }}>
          <h2 style={{ fontSize: 22, fontWeight: "bold", margin: "0 0 8px 0" }}>
            {child.name}
            {child.nickname ? ` "${child.nickname}"` : ""}
          </h2>
          <p>Born: {format(new Date(child.birthDate), "MMMM d, yyyy")} ({getAge(child.birthDate)} old)</p>
        </div>

        {/* Growth Summary */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: "bold", color: "#4a3728", borderBottom: "2px solid #d4c4b0", paddingBottom: 4 }}>
            Growth ({growthRecords.length} records)
          </h3>
          {latestGrowth ? (
            <p style={{ marginTop: 8 }}>
              Latest: {latestGrowth.height} cm, {latestGrowth.weight} kg
              ({format(new Date(latestGrowth.date), "MMM d, yyyy")})
            </p>
          ) : (
            <p style={{ marginTop: 8, color: "#999" }}>No growth records</p>
          )}
          {growthRecords.length > 0 && (
            <table style={{ width: "100%", marginTop: 8, borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", borderBottom: "1px solid #ccc", padding: 4 }}>Date</th>
                  <th style={{ textAlign: "right", borderBottom: "1px solid #ccc", padding: 4 }}>Height (cm)</th>
                  <th style={{ textAlign: "right", borderBottom: "1px solid #ccc", padding: 4 }}>Weight (kg)</th>
                </tr>
              </thead>
              <tbody>
                {growthRecords.slice(0, 10).map((r) => (
                  <tr key={r.id}>
                    <td style={{ padding: 4 }}>{format(new Date(r.date), "MMM d, yyyy")}</td>
                    <td style={{ textAlign: "right", padding: 4 }}>{r.height}</td>
                    <td style={{ textAlign: "right", padding: 4 }}>{r.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* School Summary */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: "bold", color: "#4a3728", borderBottom: "2px solid #d4c4b0", paddingBottom: 4 }}>
            School ({schoolReports.length} reports)
          </h3>
          {schoolReports.length > 0 ? (
            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
              {schoolReports.slice(0, 10).map((r) => (
                <li key={r.id} style={{ marginBottom: 4 }}>
                  {r.title}{r.grade ? ` - ${r.grade}` : ""}{r.subject ? ` (${r.subject})` : ""}
                  {" — "}{format(new Date(r.date), "MMM d, yyyy")}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ marginTop: 8, color: "#999" }}>No school reports</p>
          )}
        </div>

        {/* Art Summary */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: "bold", color: "#4a3728", borderBottom: "2px solid #d4c4b0", paddingBottom: 4 }}>
            Art ({artworks.length} pieces)
          </h3>
          {artworks.length > 0 ? (
            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
              {artworks.slice(0, 10).map((a) => (
                <li key={a.id} style={{ marginBottom: 4 }}>
                  {a.title} ({a.category}) — {format(new Date(a.date), "MMM d, yyyy")}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ marginTop: 8, color: "#999" }}>No artwork</p>
          )}
        </div>

        {/* Milestones */}
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: "bold", color: "#4a3728", borderBottom: "2px solid #d4c4b0", paddingBottom: 4 }}>
            Milestones ({milestones.length} stars)
          </h3>
          {milestones.length > 0 ? (
            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
              {milestones.map((m) => (
                <li key={m.id} style={{ marginBottom: 4 }}>
                  ★ {m.title} ({m.category}) — {format(new Date(m.date), "MMM d, yyyy")}
                  {m.description ? `: ${m.description}` : ""}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ marginTop: 8, color: "#999" }}>No milestones yet</p>
          )}
        </div>

        {/* Footer */}
        <div style={{ borderTop: "2px solid #d4c4b0", paddingTop: 12, color: "#999", textAlign: "center" }}>
          KiddiCraft — Your child's adventure tracker
        </div>
      </div>
    </>,
    document.body
  );
}
