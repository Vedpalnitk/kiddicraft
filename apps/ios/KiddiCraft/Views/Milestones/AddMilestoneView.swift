import SwiftUI

struct AddMilestoneView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var date = Date()
    @State private var title = ""
    @State private var description = ""
    @State private var category = ""
    @State private var selectedIcon = "⭐"
    @State private var folder = ""
    @State private var isLoading = false
    @State private var errorMessage: String?

    var onSave: ((Milestone) -> Void)?

    private let icons = ["⭐", "🏆", "🎯", "🎓", "🚀", "💪", "🎉", "🌟", "👑", "🦄", "🎵", "⚡"]
    private let categories = ["First Time", "Achievement", "Memory", "New Skill"]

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
                    Text("ADD MILESTONE")
                        .mcHeading(size: 12)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        // Icon picker
                        VStack(spacing: 12) {
                            FieldLabel(text: "CHOOSE ICON")
                            LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 6), spacing: 10) {
                                ForEach(icons, id: \.self) { icon in
                                    Button {
                                        selectedIcon = icon
                                    } label: {
                                        Text(icon)
                                            .font(.system(size: 28))
                                            .frame(width: 44, height: 44)
                                            .background(
                                                selectedIcon == icon ? MC.gold.opacity(0.4) : MC.inputBg
                                            )
                                            .overlay(
                                                Rectangle()
                                                    .strokeBorder(
                                                        selectedIcon == icon ? MC.gold : MC.darkBrown,
                                                        lineWidth: 3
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
                                BlockTextField(placeholder: "E.G. FIRST STEPS!", text: $title)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "DESCRIPTION")
                                BlockTextField(placeholder: "DESCRIBE THIS MILESTONE", text: $description)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "CATEGORY")
                                ScrollView(.horizontal, showsIndicators: false) {
                                    HStack(spacing: 8) {
                                        ForEach(categories, id: \.self) { cat in
                                            Button {
                                                category = cat
                                            } label: {
                                                Text(cat.uppercased())
                                                    .font(.pixelDisplay(7))
                                                    .foregroundStyle(MC.textPrimary)
                                                    .tracking(0.5)
                                                    .padding(.horizontal, 12)
                                                    .padding(.vertical, 6)
                                                    .background(
                                                        category == cat ? MC.redstone : MC.inputBg
                                                    )
                                                    .overlay(
                                                        Rectangle()
                                                            .strokeBorder(
                                                                category == cat ? MC.redstone : MC.darkBrown,
                                                                lineWidth: 2
                                                            )
                                                    )
                                            }
                                        }
                                    }
                                }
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
                                PixelButtonDisabled(title: "SAVE MILESTONE")
                            } else {
                                PixelButton(title: "SAVE MILESTONE", color: MC.redstone) {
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
                let req = MilestoneRequest(
                    date: DateFormatter.apiDate.string(from: date),
                    title: title,
                    description: description.isEmpty ? nil : description,
                    category: category.isEmpty ? nil : category,
                    icon: selectedIcon,
                    folder: folder.isEmpty ? nil : folder
                )
                let milestone = try await APIService.shared.addMilestone(childId: childId, req)
                await MainActor.run {
                    onSave?(milestone)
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
