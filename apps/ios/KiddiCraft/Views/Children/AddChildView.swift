import SwiftUI

// MARK: - Avatar Picker (Characters + Letters tabs, matching web avatar-picker.tsx)

struct AvatarPickerView: View {
    @Binding var selectedAvatar: String
    @State private var tab: AvatarTab = .characters

    enum AvatarTab {
        case characters, letters
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("PICK AVATAR")
                .font(.pixelDisplay(10))
                .foregroundStyle(MC.textPrimary)
                .tracking(0.5)
                .textCase(.uppercase)

            // Tab toggle (matches web: Characters / Letters buttons)
            HStack(spacing: 8) {
                tabButton("CHARACTERS", isActive: tab == .characters) { tab = .characters }
                tabButton("LETTERS", isActive: tab == .letters) { tab = .letters }
            }

            if tab == .characters {
                // 8 MC character heads in a wrap grid
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
                    ForEach(PixelCharacter.all) { character in
                        Button {
                            selectedAvatar = character.id
                        } label: {
                            VStack(spacing: 4) {
                                PixelAvatar(character: character, size: 32)
                                    .overlay(
                                        Rectangle()
                                            .strokeBorder(MC.darkBrown, lineWidth: 2)
                                    )
                                Text(character.name.uppercased())
                                    .font(.pixelDisplay(5))
                                    .foregroundStyle(MC.textMuted)
                                    .tracking(0.5)
                            }
                            .padding(8)
                            .background(
                                selectedAvatar == character.id
                                    ? BlockColorVariant.grass.bg
                                    : Color(hex: 0x5A4832)
                            )
                            .overlay(
                                Rectangle()
                                    .strokeBorder(
                                        selectedAvatar == character.id ? MC.gold : MC.darkBrown,
                                        lineWidth: selectedAvatar == character.id ? 4 : 3
                                    )
                            )
                            .offset(y: selectedAvatar == character.id ? -3 : 0)
                        }
                        .buttonStyle(.plain)
                    }
                }
            } else {
                // A-Z letter grid
                let letters = Array("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
                let letterColors: [UInt] = [
                    0xE53935, 0xD81B60, 0x8E24AA, 0x5E35B1, 0x3949AB,
                    0x1E88E5, 0x039BE5, 0x00ACC1, 0x00897B, 0x43A047,
                    0x7CB342, 0xC0CA33, 0xFDD835, 0xFFB300, 0xFB8C00,
                    0xF4511E, 0x6D4C41, 0x546E7A, 0xE53935, 0xD81B60,
                    0x8E24AA, 0x5E35B1, 0x3949AB, 0x1E88E5, 0x039BE5,
                    0x00ACC1
                ]

                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 7), spacing: 6) {
                    ForEach(0..<26, id: \.self) { i in
                        let letter = String(letters[i])
                        Button {
                            selectedAvatar = letter
                        } label: {
                            Text(letter)
                                .font(.system(size: 16, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 36, height: 36)
                                .background(Color(hex: letterColors[i]))
                                .overlay(
                                    Rectangle()
                                        .strokeBorder(
                                            selectedAvatar == letter ? MC.gold : MC.darkBrown,
                                            lineWidth: selectedAvatar == letter ? 4 : 3
                                        )
                                )
                                .offset(y: selectedAvatar == letter ? -3 : 0)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private func tabButton(_ title: String, isActive: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.pixelDisplay(7))
                .foregroundStyle(isActive ? MC.textPrimary : MC.textMuted)
                .tracking(0.5)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(isActive ? BlockColorVariant.grass.bg : Color(hex: 0x5A4832))
                .overlay(
                    Rectangle()
                        .strokeBorder(
                            isActive ? MC.textPrimary : MC.darkBrown,
                            lineWidth: 3
                        )
                )
                .offset(y: isActive ? -2 : 0)
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Favorite Block Color Picker (matches web: 6 color options)

struct FavoriteBlockPicker: View {
    @Binding var selectedColor: String

    private let colorOptions: [(String, String, BlockColorVariant)] = [
        ("GRASS", "grass", .grass),
        ("DIAMOND", "diamond", .diamond),
        ("GOLD", "gold", .gold),
        ("REDSTONE", "redstone", .redstone),
        ("STONE", "stone", .stone),
        ("DIRT", "dirt", .dirt),
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("FAVORITE BLOCK")
                .font(.pixelDisplay(10))
                .foregroundStyle(MC.textPrimary)
                .tracking(0.5)
                .textCase(.uppercase)

            // Wrap layout matching web's flex-wrap
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
                ForEach(colorOptions, id: \.1) { name, value, variant in
                    Button {
                        selectedColor = value
                    } label: {
                        Text(name)
                            .font(.pixelDisplay(7))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(0.5)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 8)
                            .frame(maxWidth: .infinity)
                            .background(variant.bg)
                            .overlay(
                                Rectangle()
                                    .strokeBorder(
                                        selectedColor == value ? MC.textPrimary : MC.darkBrown,
                                        lineWidth: selectedColor == value ? 4 : 3
                                    )
                            )
                            .offset(y: selectedColor == value ? -3 : 0)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

// MARK: - Add Child View (matches web add-child-form.tsx)

struct AddChildView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var nickname = ""
    @State private var birthDate = Date()
    @State private var selectedAvatar = "steve"
    @State private var favoriteColor = "grass"
    @State private var isLoading = false
    @State private var errorMessage: String?

    var existingChild: Child?
    var onSave: ((Child) -> Void)?

    private var isEditing: Bool { existingChild != nil }

    var body: some View {
        ZStack {
            // Dark overlay background matching web
            Color(hex: 0x1A1510).opacity(0.95).ignoresSafeArea()

            VStack(spacing: 0) {
                // Header (matches web: pickaxe icon + "Add Miner" + X close button)
                HStack {
                    HStack(spacing: 8) {
                        Image(systemName: "hammer.fill")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(MC.gold)
                        Text(isEditing ? "EDIT MINER" : "ADD MINER")
                            .font(.pixelDisplay(14))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(1)
                    }

                    Spacer()

                    // Close button (redstone, matching web)
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 14, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 32, height: 32)
                            .block3D(variant: .redstone, borderWidth: 3, shadowHeight: 2)
                    }
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        // Avatar picker section
                        AvatarPickerView(selectedAvatar: $selectedAvatar)
                            .padding(16)
                            .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)

                        // Name fields section
                        VStack(spacing: 14) {
                            VStack(alignment: .leading, spacing: 6) {
                                Text("NAME *")
                                    .font(.pixelDisplay(10))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(0.5)
                                BlockTextField(placeholder: "ENTER NAME", text: $name)
                                    .textInputAutocapitalization(.words)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                Text("NICKNAME")
                                    .font(.pixelDisplay(10))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(0.5)
                                BlockTextField(placeholder: "OPTIONAL", text: $nickname)
                                    .textInputAutocapitalization(.words)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                Text("BIRTH DATE *")
                                    .font(.pixelDisplay(10))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(0.5)
                                DatePicker("", selection: $birthDate, displayedComponents: .date)
                                    .datePickerStyle(.compact)
                                    .labelsHidden()
                                    .tint(MC.grassGreen)
                                    .colorScheme(.dark)
                            }
                        }
                        .padding(16)
                        .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)

                        // Favorite block color
                        FavoriteBlockPicker(selectedColor: $favoriteColor)
                            .padding(16)
                            .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)

                        if let error = errorMessage {
                            Text(error.uppercased())
                                .font(.pixelBody(14))
                                .foregroundStyle(MC.textPrimary)
                                .padding(12)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .block3D(variant: .redstone, borderWidth: 3, shadowHeight: 3)
                        }

                        // Buttons (matches web: Cancel stone + Create grass)
                        HStack(spacing: 12) {
                            PixelButton(title: "CANCEL", color: BlockColorVariant.stone.bg) {
                                dismiss()
                            }

                            if isLoading {
                                ProgressView()
                                    .tint(MC.grassGreen)
                                    .frame(maxWidth: .infinity, minHeight: 48)
                            } else if name.isEmpty {
                                PixelButtonDisabled(title: isEditing ? "SAVE" : "CREATE")
                            } else {
                                PixelButton(title: isEditing ? "SAVE" : "CREATE") {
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
                let req = ChildRequest(
                    name: name,
                    nickname: nickname.isEmpty ? nil : nickname,
                    birthDate: DateFormatter.apiDate.string(from: birthDate),
                    avatar: selectedAvatar,
                    favoriteColor: favoriteColor
                )
                let child: Child
                if let existing = existingChild {
                    child = try await APIService.shared.updateChild(id: existing.id, req)
                } else {
                    child = try await APIService.shared.addChild(req)
                }
                await MainActor.run {
                    onSave?(child)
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

// MARK: - Pre-populate from existing child
extension AddChildView {
    init(existingChild: Child, onSave: @escaping (Child) -> Void) {
        self.existingChild = existingChild
        self.onSave = onSave
        _name = State(initialValue: existingChild.name)
        _nickname = State(initialValue: existingChild.nickname ?? "")
        _selectedAvatar = State(initialValue: existingChild.avatar ?? "steve")
        _favoriteColor = State(initialValue: existingChild.favoriteColor ?? "grass")
        if let bd = existingChild.birthDate,
           let date = DateFormatter.yyyyMMdd.date(from: bd) ?? ISO8601DateFormatter().date(from: bd) {
            _birthDate = State(initialValue: date)
        } else {
            _birthDate = State(initialValue: Date())
        }
    }
}
