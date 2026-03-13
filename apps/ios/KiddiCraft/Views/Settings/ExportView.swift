import SwiftUI
import UIKit

struct ExportView: View {
    let children: [Child]
    @State private var selectedChildId: String?
    @State private var isGenerating = false
    @State private var showShare = false
    @State private var pdfData: Data?
    @State private var errorMessage: String?

    var body: some View {
        VStack(spacing: 14) {
            Text("EXPORT PDF")
                .mcHeading(size: 12)
                .frame(maxWidth: .infinity, alignment: .leading)

            // Child picker
            if children.isEmpty {
                Text("NO CHILDREN TO EXPORT")
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(children) { child in
                            Button {
                                selectedChildId = child.id
                            } label: {
                                HStack(spacing: 6) {
                                    AvatarView(avatar: child.avatar, name: child.name, size: 24)
                                    Text(child.name.uppercased())
                                        .font(.pixelDisplay(8))
                                        .foregroundStyle(MC.textPrimary)
                                        .tracking(0.5)
                                }
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .background(selectedChildId == child.id ? MC.grassGreen : MC.inputBg)
                                .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }

                if let error = errorMessage {
                    Text(error.uppercased())
                        .font(.pixelBody(12))
                        .foregroundStyle(MC.textPrimary)
                        .padding(8)
                        .block3D(variant: .redstone, borderWidth: 3, shadowHeight: 3)
                }

                if isGenerating {
                    ProgressView().tint(MC.grassGreen)
                } else if selectedChildId != nil {
                    PixelButton(title: "GENERATE PDF", color: MC.diamondCyan, fontSize: 10) {
                        generatePDF()
                    }
                }
            }
        }
        .padding(16)
        .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
        .sheet(isPresented: $showShare) {
            if let data = pdfData {
                ShareSheet(items: [data])
            }
        }
    }

    private func generatePDF() {
        guard let childId = selectedChildId,
              let child = children.first(where: { $0.id == childId }) else { return }
        isGenerating = true
        errorMessage = nil

        Task {
            do {
                let growth = try? await APIService.shared.getGrowthRecords(childId: childId)
                let school = try? await APIService.shared.getSchoolRecords(childId: childId)
                let art = try? await APIService.shared.getArtRecords(childId: childId)
                let milestones = try? await APIService.shared.getMilestones(childId: childId)

                let data = renderPDF(
                    child: child,
                    growth: growth ?? [],
                    school: school ?? [],
                    art: art ?? [],
                    milestones: milestones ?? []
                )

                await MainActor.run {
                    pdfData = data
                    isGenerating = false
                    showShare = true
                }
            }
        }
    }

    private func renderPDF(child: Child, growth: [GrowthRecord], school: [SchoolRecord], art: [ArtRecord], milestones: [Milestone]) -> Data {
        let pageWidth: CGFloat = 612
        let pageHeight: CGFloat = 792
        let margin: CGFloat = 50

        let renderer = UIGraphicsPDFRenderer(bounds: CGRect(x: 0, y: 0, width: pageWidth, height: pageHeight))

        return renderer.pdfData { context in
            context.beginPage()
            var y: CGFloat = margin

            // Title
            let titleAttrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 24, weight: .bold),
                .foregroundColor: UIColor.black
            ]
            let title = "KiddiCraft Report: \(child.name)"
            (title as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: titleAttrs)
            y += 40

            // Birth date
            if let bd = child.birthDate {
                let bdAttrs: [NSAttributedString.Key: Any] = [
                    .font: UIFont.systemFont(ofSize: 14),
                    .foregroundColor: UIColor.darkGray
                ]
                ("Birth Date: \(bd.displayDate)" as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: bdAttrs)
                y += 25
            }

            let sectionAttrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 18, weight: .semibold),
                .foregroundColor: UIColor.black
            ]
            let bodyAttrs: [NSAttributedString.Key: Any] = [
                .font: UIFont.systemFont(ofSize: 12),
                .foregroundColor: UIColor.darkGray
            ]

            // Growth section
            if !growth.isEmpty {
                y += 10
                ("Growth Records (\(growth.count))" as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: sectionAttrs)
                y += 25
                for record in growth.prefix(20) {
                    if y > pageHeight - margin { context.beginPage(); y = margin }
                    let h = record.height.map { String(format: "%.1f cm", $0) } ?? "-"
                    let w = record.weight.map { String(format: "%.1f kg", $0) } ?? "-"
                    let line = "\(record.date.displayDate) — Height: \(h), Weight: \(w)"
                    (line as NSString).draw(at: CGPoint(x: margin + 10, y: y), withAttributes: bodyAttrs)
                    y += 18
                }
            }

            // School section
            if !school.isEmpty {
                y += 10
                if y > pageHeight - 100 { context.beginPage(); y = margin }
                ("School Records (\(school.count))" as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: sectionAttrs)
                y += 25
                for record in school.prefix(20) {
                    if y > pageHeight - margin { context.beginPage(); y = margin }
                    let grade = record.grade ?? ""
                    let line = "\(record.date.displayDate) — \(record.title) \(grade)"
                    (line as NSString).draw(at: CGPoint(x: margin + 10, y: y), withAttributes: bodyAttrs)
                    y += 18
                }
            }

            // Art section
            if !art.isEmpty {
                y += 10
                if y > pageHeight - 100 { context.beginPage(); y = margin }
                ("Art Records (\(art.count))" as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: sectionAttrs)
                y += 25
                for record in art.prefix(20) {
                    if y > pageHeight - margin { context.beginPage(); y = margin }
                    let cat = record.category ?? ""
                    let line = "\(record.date.displayDate) — \(record.title) [\(cat)]"
                    (line as NSString).draw(at: CGPoint(x: margin + 10, y: y), withAttributes: bodyAttrs)
                    y += 18
                }
            }

            // Milestones section
            if !milestones.isEmpty {
                y += 10
                if y > pageHeight - 100 { context.beginPage(); y = margin }
                ("Milestones (\(milestones.count))" as NSString).draw(at: CGPoint(x: margin, y: y), withAttributes: sectionAttrs)
                y += 25
                for milestone in milestones.prefix(20) {
                    if y > pageHeight - margin { context.beginPage(); y = margin }
                    let line = "\(milestone.date.displayDate) — \(milestone.title)"
                    (line as NSString).draw(at: CGPoint(x: margin + 10, y: y), withAttributes: bodyAttrs)
                    y += 18
                }
            }
        }
    }
}
