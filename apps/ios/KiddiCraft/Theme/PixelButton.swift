import SwiftUI

// MARK: - 3D Block Button with press animation

struct PixelButton: View {
    let title: String
    var color: Color = MC.grassGreen
    var fullWidth: Bool = true
    var fontSize: CGFloat = 12
    let action: () -> Void

    @State private var isPressed = false

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.pixelDisplay(fontSize))
                .textCase(.uppercase)
                .tracking(MCType.buttonTextTracking)
                .foregroundStyle(MC.textPrimary)
                .frame(maxWidth: fullWidth ? .infinity : nil)
                .padding(.vertical, 16)
                .padding(.horizontal, 28)
                .block3D(
                    bg: color,
                    border: MC.darkBrown,
                    borderWidth: 4,
                    shadowHeight: 6,
                    isPressed: isPressed
                )
        }
        .buttonStyle(.plain)
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in
                    withAnimation(.easeInOut(duration: 0.05)) { isPressed = true }
                }
                .onEnded { _ in
                    withAnimation(.easeInOut(duration: 0.1)) { isPressed = false }
                }
        )
    }
}

// MARK: - Disabled state button

struct PixelButtonDisabled: View {
    let title: String
    var fontSize: CGFloat = 12

    var body: some View {
        Text(title)
            .font(.pixelDisplay(fontSize))
            .textCase(.uppercase)
            .tracking(MCType.buttonTextTracking)
            .foregroundStyle(MC.textMuted)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .padding(.horizontal, 24)
            .block3D(
                bg: MC.stoneGray.opacity(0.5),
                border: MC.darkBrown,
                borderWidth: 4,
                shadowHeight: 4
            )
    }
}

// MARK: - Small inline button (for edit/delete)

struct SmallBlockButton: View {
    let systemImage: String
    var color: Color = MC.grassGreen
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: systemImage)
                .font(.system(size: 14, weight: .bold))
                .foregroundStyle(MC.textPrimary)
                .frame(width: 34, height: 34)
                .background(color)
                .overlay(
                    Rectangle()
                        .strokeBorder(MC.darkBrown, lineWidth: 2)
                )
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Toggle Tab Button (Stars/Journal, Login/Register)

struct BlockToggleButton: View {
    let title: String
    let isActive: Bool
    var activeColor: Color = MC.grassGreen
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.pixelDisplay(10))
                .textCase(.uppercase)
                .tracking(MCType.titleMediumTracking)
                .foregroundStyle(isActive ? MC.textPrimary : MC.textMuted)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 14)
                .block3D(
                    bg: isActive ? activeColor : MC.dirtBrown,
                    border: MC.darkBrown,
                    borderWidth: 3,
                    shadowHeight: isActive ? 4 : 2,
                    isPressed: !isActive
                )
        }
        .buttonStyle(.plain)
    }
}
