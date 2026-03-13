import SwiftUI

struct AddSchoolView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var date = Date()
    @State private var title = ""
    @State private var grade = ""
    @State private var subject = ""
    @State private var teacherNotes = ""
    @State private var folder = ""
    @State private var isLoading = false
    @State private var errorMessage: String?

    var existingRecord: SchoolRecord?
    var onSave: ((SchoolRecord) -> Void)?

    private var isEditing: Bool { existingRecord != nil }

    var body: some View {
        ZStack {
            Color.black.opacity(0.9).ignoresSafeArea()

            VStack(spacing: 0) {
                HStack {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 32, height: 32)
                    }
                    Spacer()
                    Text(isEditing ? "EDIT SCHOOL RECORD" : "ADD SCHOOL RECORD")
                        .mcHeading(size: 10)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        VStack(spacing: 14) {
                            BlockDatePicker(label: "DATE", date: $date)

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "TITLE *")
                                BlockTextField(placeholder: "E.G. MATH TEST", text: $title)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "SUBJECT")
                                BlockTextField(placeholder: "E.G. MATHEMATICS", text: $subject)
                                    .textInputAutocapitalization(.words)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "GRADE")
                                BlockTextField(placeholder: "E.G. A+", text: $grade)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "TEACHER NOTES")
                                BlockTextField(placeholder: "OPTIONAL NOTES", text: $teacherNotes)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "FOLDER")
                                BlockTextField(placeholder: "OPTIONAL FOLDER NAME", text: $folder)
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
                            } else if title.isEmpty {
                                PixelButtonDisabled(title: "SAVE RECORD")
                            } else {
                                PixelButton(title: "SAVE RECORD", color: MC.gold) {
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
                let req = SchoolRequest(
                    date: DateFormatter.apiDate.string(from: date),
                    title: title,
                    grade: grade.isEmpty ? nil : grade,
                    subject: subject.isEmpty ? nil : subject,
                    teacherNotes: teacherNotes.isEmpty ? nil : teacherNotes,
                    folder: folder.isEmpty ? nil : folder
                )
                let record: SchoolRecord
                if let existing = existingRecord {
                    record = try await APIService.shared.updateSchoolRecord(id: existing.id, req)
                } else {
                    record = try await APIService.shared.addSchoolRecord(childId: childId, req)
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

extension AddSchoolView {
    init(existingRecord: SchoolRecord, onSave: @escaping (SchoolRecord) -> Void) {
        self.existingRecord = existingRecord
        self.onSave = onSave
        if let d = DateFormatter.yyyyMMdd.date(from: existingRecord.date) {
            _date = State(initialValue: d)
        }
        _title = State(initialValue: existingRecord.title)
        _grade = State(initialValue: existingRecord.grade ?? "")
        _subject = State(initialValue: existingRecord.subject ?? "")
        _teacherNotes = State(initialValue: existingRecord.teacherNotes ?? "")
        _folder = State(initialValue: existingRecord.folder ?? "")
    }
}
