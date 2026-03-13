import SwiftUI

struct ChildPickerView: View {
    let children: [Child]
    @Binding var selectedChild: Child?
    var onAddChild: () -> Void

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 12) {
                ForEach(children) { child in
                    let isSelected = selectedChild?.id == child.id
                    let variant: BlockColorVariant = isSelected
                        ? variantForColor(child.favoriteColor)
                        : .dirt

                    Button {
                        selectedChild = child
                    } label: {
                        HStack(spacing: 8) {
                            AvatarView(avatar: child.avatar, name: child.name, size: 32)

                            Text((child.nickname ?? child.name).uppercased())
                                .font(.pixelDisplay(8))
                                .foregroundStyle(MC.textPrimary)
                                .tracking(0.5)
                                .lineLimit(1)
                        }
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .block3D(
                            variant: variant,
                            borderWidth: 4,
                            shadowHeight: isSelected ? 5 : 4
                        )
                        .if(isSelected) { view in
                            view.enchantGlow()
                        }
                    }
                    .buttonStyle(.plain)
                }

                // Add child button (stone variant, matches web)
                Button(action: onAddChild) {
                    HStack(spacing: 6) {
                        Image(systemName: "plus")
                            .font(.system(size: 14, weight: .bold))
                        Text("ADD")
                            .font(.pixelDisplay(8))
                            .tracking(0.5)
                    }
                    .foregroundStyle(MC.textPrimary)
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .block3D(
                        variant: .stone,
                        borderWidth: 4,
                        shadowHeight: 4
                    )
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 6)
        }
    }

    /// Map child's favoriteColor string to BlockColorVariant
    private func variantForColor(_ color: String?) -> BlockColorVariant {
        switch color {
        case "grass", "green": return .grass
        case "diamond", "blue": return .diamond
        case "gold": return .gold
        case "redstone", "red": return .redstone
        case "stone", "gray": return .stone
        case "dirt", "brown": return .dirt
        default: return .grass
        }
    }
}
