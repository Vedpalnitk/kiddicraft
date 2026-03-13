import SwiftUI

struct AddJournalView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var date = Date()
    @State private var title = ""
    @State private var content = ""
    @State private var selectedMood = ""
    @State private var folder = ""
    @State private var isLoading = false
    @State private var errorMessage: String?

    var onSave: ((JournalEntry) -> Void)?

    private let moods = [
        ("HAPPY", "happy", "😊"),
        ("SAD", "sad", "😢"),
        ("EXCITED", "excited", "🤩"),
        ("CALM", "calm", "😌"),
        ("SILLY", "silly", "🤪"),
        ("TIRED", "tired", "😴"),
        ("PROUD", "proud", "🥹"),
        ("LOVED", "loved", "🥰")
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
                    Text("ADD JOURNAL ENTRY")
                        .mcHeading(size: 10)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        // Mood picker
                        VStack(spacing: 12) {
                            FieldLabel(text: "HOW ARE THEY FEELING?")
                            LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 4), spacing: 10) {
                                ForEach(moods, id: \.1) { mood in
                                    Button {
                                        selectedMood = mood.1
                                    } label: {
                                        VStack(spacing: 4) {
                                            Text(mood.2)
                                                .font(.system(size: 28))
                                            Text(mood.0)
                                                .font(.pixelDisplay(6))
                                                .foregroundStyle(
                                                    selectedMood == mood.1 ? MC.textPrimary : MC.textMuted
                                                )
                                                .tracking(0.5)
                                        }
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 8)
                                        .background(
                                            selectedMood == mood.1 ? MC.redstone.opacity(0.4) : MC.inputBg
                                        )
                                        .overlay(
                                            Rectangle()
                                                .strokeBorder(
                                                    selectedMood == mood.1 ? MC.redstone : MC.darkBrown,
                                                    lineWidth: 2
                                                )
                                        )
                                    }
                                }
                            }
                        }
                        .padding(16)
                        .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 5)

                        VStack(spacing: 14) {
                            BlockDatePicker(label: "DATE", date: $date)

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "TITLE *")
                                BlockTextField(placeholder: "E.G. A GREAT DAY!", text: $title)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "CONTENT")
                                BlockTextField(placeholder: "WRITE ABOUT THEIR DAY...", text: $content)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "FOLDER")
                                BlockTextField(placeholder: "OPTIONAL FOLDER", text: $folder)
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
                                PixelButtonDisabled(title: "SAVE ENTRY")
                            } else {
                                PixelButton(title: "SAVE ENTRY", color: MC.redstone) {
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
                let req = JournalRequest(
                    date: DateFormatter.apiDate.string(from: date),
                    title: title,
                    content: content.isEmpty ? nil : content,
                    mood: selectedMood.isEmpty ? nil : selectedMood,
                    folder: folder.isEmpty ? nil : folder
                )
                let entry = try await APIService.shared.addJournalEntry(childId: childId, req)
                await MainActor.run {
                    onSave?(entry)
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
