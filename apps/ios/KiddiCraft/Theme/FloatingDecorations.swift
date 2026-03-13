import SwiftUI

// MARK: - Floating Ore Blocks (background decoration)

struct FloatingDecorations: View {
    @State private var animating = false

    private static let ores: [(Color, CGFloat, CGFloat, CGFloat, Double, Bool)] = [
        // (color, x%, y%, size, delay, isRotated)
        (Color(hex: 0x4DB8B0), 0.05, 0.08, 16, 0, false),     // diamond
        (Color(hex: 0xC5A020), 0.92, 0.15, 14, 1.5, false),   // gold
        (Color(hex: 0x3D9140), 0.12, 0.35, 12, 0.8, false),   // emerald
        (Color(hex: 0xC43030), 0.88, 0.42, 18, 2.0, false),   // redstone
        (Color(hex: 0x2A2A2A), 0.08, 0.55, 14, 3.0, false),   // coal
        (Color(hex: 0xD4C8A0), 0.95, 0.62, 16, 0.5, false),   // iron
        (Color(hex: 0x2645A0), 0.04, 0.72, 12, 1.8, false),   // lapis
        (Color(hex: 0xB87333), 0.90, 0.78, 14, 2.5, false),   // copper
        (Color(hex: 0x8B45A0), 0.15, 0.88, 16, 1.0, true),    // amethyst (rotated)
        (Color(hex: 0x4DB8B0), 0.85, 0.28, 12, 3.5, false),   // diamond
        (Color(hex: 0xC5A020), 0.03, 0.48, 14, 0.3, false),   // gold
        (Color(hex: 0x3D9140), 0.93, 0.52, 16, 2.2, false),   // emerald
        (Color(hex: 0xC43030), 0.10, 0.18, 12, 1.2, false),   // redstone
        (Color(hex: 0x2645A0), 0.87, 0.90, 14, 4.0, false),   // lapis
    ]

    var body: some View {
        GeometryReader { geo in
            ForEach(0..<Self.ores.count, id: \.self) { i in
                let ore = Self.ores[i]
                PixelOreBlock(color: ore.0, size: ore.3, isRotated: ore.5)
                    .position(
                        x: geo.size.width * ore.1,
                        y: geo.size.height * ore.2
                    )
                    .offset(y: animating ? -8 : 0)
                    .animation(
                        .easeInOut(duration: Double.random(in: 3...5))
                        .repeatForever(autoreverses: true)
                        .delay(ore.4),
                        value: animating
                    )
            }
        }
        .opacity(0.4)
        .allowsHitTesting(false)
        .onAppear { animating = true }
    }
}

struct PixelOreBlock: View {
    let color: Color
    var size: CGFloat = 16
    var isRotated: Bool = false

    var body: some View {
        Rectangle()
            .fill(color)
            .frame(width: size, height: size)
            .overlay(
                Rectangle()
                    .strokeBorder(Color(hex: 0x4A3B2A), lineWidth: 2)
            )
            .overlay(alignment: .topLeading) {
                Rectangle()
                    .fill(Color.white.opacity(0.2))
                    .frame(width: size - 4, height: 2)
                    .offset(x: 2, y: 2)
            }
            .overlay(alignment: .bottomTrailing) {
                Rectangle()
                    .fill(Color.black.opacity(0.3))
                    .frame(width: size - 4, height: 2)
                    .offset(x: -2, y: -2)
            }
            .rotationEffect(isRotated ? .degrees(45) : .zero)
    }
}
