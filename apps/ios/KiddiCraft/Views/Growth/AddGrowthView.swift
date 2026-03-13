import SwiftUI

struct AddGrowthView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var date = Date()
    @State private var height = ""
    @State private var weight = ""
    @State private var notes = ""
    @State private var isLoading = false
    @State private var errorMessage: String?

    var existingRecord: GrowthRecord?
    var onSave: ((GrowthRecord) -> Void)?

    private var isEditing: Bool { existingRecord != nil }

    var body: some View {
        ZStack {
            Color.black.opacity(0.9).ignoresSafeArea()

            VStack(spacing: 0) {
                // Header
                HStack {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 32, height: 32)
                    }
                    Spacer()
                    Text(isEditing ? "EDIT GROWTH" : "ADD GROWTH")
                        .mcHeading(size: 12)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        VStack(spacing: 14) {
                            BlockDatePicker(label: "DATE", date: $date)

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "HEIGHT (CM)")
                                BlockTextField(placeholder: "E.G. 95.5", text: $height)
                                    .keyboardType(.decimalPad)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "WEIGHT (KG)")
                                BlockTextField(placeholder: "E.G. 14.2", text: $weight)
                                    .keyboardType(.decimalPad)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "NOTES")
                                BlockTextField(placeholder: "OPTIONAL NOTES", text: $notes)
                            }
                        }
                        .padding(16)
                        .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 5)

                        if let error = errorMessage {
                            Text(error.uppercased())
                                .font(.pixelBody(14))
                                .foregroundStyle(MC.textPrimary)
                                .padding(12)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .block3D(bg: MC.redstone, border: MC.darkBrown, borderWidth: 3, shadowHeight: 3)
                        }

                        HStack(spacing: 12) {
                            PixelButton(title: "CANCEL", color: MC.stoneGray) {
                                dismiss()
                            }

                            if isLoading {
                                ProgressView().tint(MC.grassGreen).frame(maxWidth: .infinity, minHeight: 48)
                            } else {
                                PixelButton(title: "SAVE RECORD", color: MC.diamondCyan) {
                                    save()
                                }
                            }
                        }

                        Spacer().frame(height: 20)
                    }
                    .padding(.horizontal, 16)
                }
            }
        }
    }

    private func save() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        errorMessage = nil
        Task {
            do {
                let req = GrowthRequest(
                    date: DateFormatter.apiDate.string(from: date),
                    height: Double(height),
                    weight: Double(weight),
                    notes: notes.isEmpty ? nil : notes
                )
                let record: GrowthRecord
                if let existing = existingRecord {
                    record = try await APIService.shared.updateGrowthRecord(id: existing.id, req)
                } else {
                    record = try await APIService.shared.addGrowthRecord(childId: childId, req)
                }
                await MainActor.run {
                    onSave?(record)
                    dismiss()
                }
            } catch {
                await MainActor.run {
                    errorMessage = error.localizedDescription
                    isLoading = false
                }
            }
        }
    }
}

extension AddGrowthView {
    init(existingRecord: GrowthRecord, onSave: @escaping (GrowthRecord) -> Void) {
        self.existingRecord = existingRecord
        self.onSave = onSave
        if let d = DateFormatter.yyyyMMdd.date(from: existingRecord.date) {
            _date = State(initialValue: d)
        }
        _height = State(initialValue: existingRecord.height.map { String(format: "%.1f", $0) } ?? "")
        _weight = State(initialValue: existingRecord.weight.map { String(format: "%.1f", $0) } ?? "")
        _notes = State(initialValue: existingRecord.notes ?? "")
    }
}
