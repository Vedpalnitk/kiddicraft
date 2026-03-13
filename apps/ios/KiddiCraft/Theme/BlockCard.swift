import SwiftUI

// MARK: - 3D Block Card

struct BlockCard<Content: View>: View {
    var accentColor: Color? = nil
    var backgroundColor: Color = MC.dirtBrown
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .padding(MCSpacing.cardPadding)
            .block3D(
                bg: backgroundColor,
                border: MC.darkBrown,
                borderWidth: MCSpacing.borderWidth,
                shadowHeight: MCSpacing.dropShadow
            )
    }
}

// MARK: - Colored Icon Block (square icon with colored bg)

struct IconBlock: View {
    let systemName: String
    var color: Color = MC.grassGreen
    var size: CGFloat = MCSpacing.iconBlockSize

    var body: some View {
        Image(systemName: systemName)
            .font(.system(size: size * 0.45, weight: .bold))
            .foregroundStyle(MC.textPrimary)
            .frame(width: size, height: size)
            .block3D(
                bg: color,
                border: MC.darkBrown,
                borderWidth: MCSpacing.iconBlockBorder,
                shadowHeight: MCSpacing.iconBlockShadow
            )
    }
}

// MARK: - Block Text Field

struct BlockTextField: View {
    let placeholder: String
    @Binding var text: String
    var isSecure: Bool = false
    @FocusState private var isFocused: Bool

    var body: some View {
        Group {
            if isSecure {
                SecureField(placeholder, text: $text)
                    .focused($isFocused)
            } else {
                TextField(placeholder, text: $text)
                    .focused($isFocused)
            }
        }
        .font(.pixelBody(18))
        .padding(.horizontal, 14)
        .padding(.vertical, 13)
        .background(MC.inputBg)
        .foregroundStyle(MC.textPrimary)
        .overlay(
            Rectangle()
                .strokeBorder(isFocused ? MC.grassGreen : MC.darkBrown, lineWidth: MCSpacing.inputBorder)
        )
        .autocorrectionDisabled()
        .textInputAutocapitalization(.never)
    }
}

// MARK: - Block Date Picker

struct BlockDatePicker: View {
    let label: String
    @Binding var date: Date

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(label)
                .font(.pixelDisplay(11))
                .textCase(.uppercase)
                .foregroundStyle(MC.textSecondary)
                .tracking(0.5)

            DatePicker("", selection: $date, displayedComponents: .date)
                .datePickerStyle(.compact)
                .labelsHidden()
                .tint(MC.grassGreen)
                .colorScheme(.dark)
        }
    }
}

// MARK: - Field Label

struct FieldLabel: View {
    let text: String

    var body: some View {
        Text(text)
            .font(.pixelDisplay(11))
            .textCase(.uppercase)
            .foregroundStyle(MC.textSecondary)
            .tracking(0.5)
    }
}

// MARK: - Empty State

struct EmptyStateView: View {
    let icon: String
    let title: String
    let subtitle: String

    var body: some View {
        VStack(spacing: 16) {
            Text(icon)
                .font(.system(size: 56))

            Text(title)
                .mcHeading(size: 14)

            if !subtitle.isEmpty {
                Text(subtitle)
                    .font(.pixelBody(20))
                    .foregroundStyle(MC.textMuted)
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 72)
        .padding(.horizontal, 32)
    }
}

// MARK: - Search Bar

struct BlockSearchBar: View {
    @Binding var text: String

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 16, weight: .bold))
                .foregroundStyle(MC.textMuted)

            TextField("SEARCH...", text: $text)
                .font(.pixelBody(18))
                .foregroundStyle(MC.textPrimary)
                .textCase(.uppercase)
                .autocorrectionDisabled()
                .textInputAutocapitalization(.never)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .background(MC.inputBg)
        .overlay(
            Rectangle()
                .strokeBorder(MC.darkBrown, lineWidth: MCSpacing.inputBorder)
        )
    }
}

// MARK: - Section Header with Add Button

struct SectionHeader: View {
    let icon: String
    let title: String
    var iconColor: Color = MC.grassGreen
    var onAdd: (() -> Void)? = nil

    var body: some View {
        HStack(spacing: MCSpacing.sectionGap) {
            IconBlock(systemName: icon, color: iconColor, size: MCSpacing.sectionIconSize)

            Text(title)
                .mcHeading(size: MCType.sectionTitleSize)

            Spacer()

            if let onAdd {
                Button(action: onAdd) {
                    Text("+")
                        .font(.pixelDisplay(MCType.buttonTextSize))
                        .foregroundStyle(MC.textPrimary)
                        .frame(width: MCSpacing.sectionAddSize, height: MCSpacing.sectionAddSize)
                        .block3D(
                            bg: MC.grassGreen,
                            border: MC.darkBrown,
                            borderWidth: MCSpacing.iconBlockBorder,
                            shadowHeight: MCSpacing.iconBlockBorder
                        )
                }
            }
        }
    }
}
