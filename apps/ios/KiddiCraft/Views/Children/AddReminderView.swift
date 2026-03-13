import SwiftUI

struct AddReminderView: View {
    @Environment(\.dismiss) private var dismiss
    let childId: String
    @State private var title = ""
    @State private var description = ""
    @State private var dueDate = Date()
    @State private var category = "other"
    @State private var isLoading = false
    @State private var errorMessage: String?

    var onSave: ((Reminder) -> Void)?

    private let categories = [
        ("vaccination", "💉", "VACCINATION"),
        ("school_event", "🏫", "SCHOOL EVENT"),
        ("birthday", "🎂", "BIRTHDAY"),
        ("doctor", "🩺", "DOCTOR"),
        ("other", "📌", "OTHER"),
    ]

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
                    Text("ADD REMINDER")
                        .mcHeading(size: 10)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        VStack(spacing: 14) {
                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "TITLE *")
                                BlockTextField(placeholder: "E.G. VACCINATION DUE", text: $title)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "DESCRIPTION")
                                BlockTextField(placeholder: "OPTIONAL DETAILS", text: $description)
                                    .textInputAutocapitalization(.sentences)
                            }

                            BlockDatePicker(label: "DUE DATE", date: $dueDate)

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "CATEGORY")
                                ScrollView(.horizontal, showsIndicators: false) {
                                    HStack(spacing: 8) {
                                        ForEach(categories, id: \.0) { id, emoji, label in
                                            Button {
                                                category = id
                                            } label: {
                                                HStack(spacing: 4) {
                                                    Text(emoji)
                                                        .font(.system(size: 14))
                                                    Text(label)
                                                        .font(.pixelDisplay(7))
                                                        .foregroundStyle(MC.textPrimary)
                                                        .tracking(0.5)
                                                }
                                                .padding(.horizontal, 10)
                                                .padding(.vertical, 6)
                                                .background(
                                                    category == id ? MC.gold : MC.inputBg
                                                )
                                                .overlay(
                                                    Rectangle()
                                                        .strokeBorder(
                                                            category == id ? MC.gold : MC.darkBrown,
                                                            lineWidth: 2
                                                        )
                                                )
                                            }
                                        }
                                    }
                                }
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
                                PixelButtonDisabled(title: "SAVE")
                            } else {
                                PixelButton(title: "SAVE", color: MC.gold) {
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
        isLoading = true
        errorMessage = nil
        Task {
            do {
                let req = ReminderRequest(
                    title: title,
                    description: description.isEmpty ? nil : description,
                    dueDate: DateFormatter.apiDate.string(from: dueDate),
                    category: category,
                    completed: false
                )
                let reminder = try await APIService.shared.addReminder(childId: childId, req)
                await MainActor.run {
                    onSave?(reminder)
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
