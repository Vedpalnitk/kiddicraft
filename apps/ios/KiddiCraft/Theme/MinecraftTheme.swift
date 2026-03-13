import SwiftUI
import UIKit

// Colors are generated — see GeneratedColors.swift
// MC enum + BlockColorVariant enum live there.

// MARK: - Color hex init

extension Color {
    init(hex: UInt, alpha: Double = 1.0) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255.0,
            green: Double((hex >> 8) & 0xFF) / 255.0,
            blue: Double(hex & 0xFF) / 255.0,
            opacity: alpha
        )
    }
}

// MARK: - Font helpers (Press Start 2P → monospaced bold, VT323 → monospaced)
// These use system monospaced as fallback. To use actual fonts, bundle the .ttf files
// and register them in Info.plist under "Fonts provided by application".

extension Font {
    /// Display font: "Press Start 2P" style - used for headings, labels, buttons
    static func pixelDisplay(_ size: CGFloat) -> Font {
        if let _ = UIFont(name: "PressStart2P-Regular", size: size) {
            return .custom("PressStart2P-Regular", size: size)
        }
        return .system(size: size, weight: .black, design: .monospaced)
    }

    /// Body font: "VT323" style - used for descriptions, body text
    static func pixelBody(_ size: CGFloat) -> Font {
        if let _ = UIFont(name: "VT323-Regular", size: size) {
            return .custom("VT323-Regular", size: size)
        }
        return .system(size: size, weight: .medium, design: .monospaced)
    }
}

// MARK: - Text style modifiers

struct PixelHeading: ViewModifier {
    var size: CGFloat = 16

    /// Match web design-token tracking per size
    private var trackingForSize: CGFloat {
        switch size {
        case 20...: return MCType.headlineLargeTracking   // 2
        case 16...: return MCType.headlineMediumTracking  // 1.5
        case 14...: return MCType.sectionTitleTracking     // 2
        case 13...: return MCType.headlineSmallTracking   // 1
        case 12...: return MCType.titleLargeTracking      // 1
        case 10...: return MCType.titleMediumTracking     // 0.5
        default:    return MCType.titleSmallTracking      // 0.5
        }
    }

    func body(content: Content) -> some View {
        content
            .font(.pixelDisplay(size))
            .textCase(.uppercase)
            .foregroundStyle(MC.textPrimary)
            .tracking(trackingForSize)
    }
}

struct PixelBody: ViewModifier {
    var size: CGFloat = 16

    func body(content: Content) -> some View {
        content
            .font(.pixelBody(size))
            .textCase(.uppercase)
            .foregroundStyle(MC.textPrimary)
    }
}

extension View {
    func mcHeading(size: CGFloat = 16) -> some View {
        modifier(PixelHeading(size: size))
    }

    func mcBody(size: CGFloat = 16) -> some View {
        modifier(PixelBody(size: size))
    }
}

// BlockColorVariant is generated — see GeneratedColors.swift

// MARK: - 3D Block modifier

struct Block3DModifier: ViewModifier {
    var backgroundColor: Color = MC.dirtBrown
    var borderColor: Color = MC.darkBrown
    var highlightColor: Color = MC.lightEdge
    var shadowColor: Color = MC.darkEdge
    var dropColor: Color = MC.dropShadow
    var borderWidth: CGFloat = MCSpacing.borderWidth
    var shadowHeight: CGFloat = MCSpacing.dropShadow
    var isPressed: Bool = false

    func body(content: Content) -> some View {
        content
            .background(backgroundColor)
            .overlay(
                Rectangle()
                    .strokeBorder(borderColor, lineWidth: borderWidth)
            )
            // Inset highlight (top + left — lighter shade)
            .overlay(alignment: .top) {
                Rectangle()
                    .fill(highlightColor)
                    .frame(height: MCSpacing.insetDepth)
                    .padding(.horizontal, borderWidth)
                    .padding(.top, borderWidth)
            }
            .overlay(alignment: .leading) {
                Rectangle()
                    .fill(highlightColor)
                    .frame(width: MCSpacing.insetDepth)
                    .padding(.vertical, borderWidth)
                    .padding(.leading, borderWidth)
            }
            // Inset shadow (bottom + right — darker shade)
            .overlay(alignment: .bottom) {
                Rectangle()
                    .fill(shadowColor)
                    .frame(height: MCSpacing.insetDepth)
                    .padding(.horizontal, borderWidth)
                    .padding(.bottom, borderWidth)
            }
            .overlay(alignment: .trailing) {
                Rectangle()
                    .fill(shadowColor)
                    .frame(width: MCSpacing.insetDepth)
                    .padding(.vertical, borderWidth)
                    .padding(.trailing, borderWidth)
            }
            // Drop shadow below
            .background(
                Rectangle()
                    .fill(dropColor)
                    .offset(y: isPressed ? 2 : shadowHeight)
            )
            .offset(y: isPressed ? 4 : 0)
    }
}

extension View {
    /// Block3D with explicit colors (backward compatible)
    func block3D(
        bg: Color = MC.dirtBrown,
        border: Color = MC.darkBrown,
        borderWidth: CGFloat = MCSpacing.borderWidth,
        shadowHeight: CGFloat = MCSpacing.dropShadow,
        isPressed: Bool = false
    ) -> some View {
        modifier(Block3DModifier(
            backgroundColor: bg,
            borderColor: border,
            borderWidth: borderWidth,
            shadowHeight: shadowHeight,
            isPressed: isPressed
        ))
    }

    /// Block3D using a named color variant (matches web CartoonCard exactly)
    func block3D(
        variant: BlockColorVariant,
        borderWidth: CGFloat = MCSpacing.borderWidth,
        shadowHeight: CGFloat = MCSpacing.dropShadow,
        isPressed: Bool = false
    ) -> some View {
        modifier(Block3DModifier(
            backgroundColor: variant.bg,
            borderColor: variant.border,
            highlightColor: variant.highlight,
            shadowColor: variant.shadow,
            dropColor: variant.drop,
            borderWidth: borderWidth,
            shadowHeight: shadowHeight,
            isPressed: isPressed
        ))
    }
}

// MARK: - Sort Mode

enum SortMode: String {
    case newest, oldest, alpha

    var next: SortMode {
        switch self {
        case .newest: return .oldest
        case .oldest: return .alpha
        case .alpha: return .newest
        }
    }

    var icon: String {
        switch self {
        case .newest: return "arrow.down"
        case .oldest: return "arrow.up"
        case .alpha: return "textformat.abc"
        }
    }

    var label: String {
        switch self {
        case .newest: return "NEWEST"
        case .oldest: return "OLDEST"
        case .alpha: return "A-Z"
        }
    }
}

struct SortButton: View {
    @Binding var mode: SortMode

    var body: some View {
        Button {
            withAnimation { mode = mode.next }
        } label: {
            HStack(spacing: 4) {
                Image(systemName: mode.icon)
                    .font(.system(size: 10, weight: .bold))
                Text(mode.label)
                    .font(.pixelDisplay(MCType.sortLabelSize))
                    .tracking(MCType.sortLabelTracking)
            }
            .foregroundStyle(MC.textPrimary)
            .padding(.horizontal, 8)
            .padding(.vertical, 5)
            .block3D(variant: .stone, borderWidth: 2, shadowHeight: 2)
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Conditional View Modifier

extension View {
    @ViewBuilder
    func `if`<Transform: View>(_ condition: Bool, transform: (Self) -> Transform) -> some View {
        if condition {
            transform(self)
        } else {
            self
        }
    }
}

// MARK: - Enchant Glow Modifier

struct EnchantGlowModifier: ViewModifier {
    @State private var shimmerOffset: CGFloat = -200

    func body(content: Content) -> some View {
        content
            .overlay(
                LinearGradient(
                    colors: [
                        Color.white.opacity(0),
                        Color.white.opacity(0.15),
                        Color(hex: 0x7B68EE).opacity(0.2),
                        Color.white.opacity(0.15),
                        Color.white.opacity(0),
                    ],
                    startPoint: .leading,
                    endPoint: .trailing
                )
                .frame(width: 80)
                .offset(x: shimmerOffset)
                .blendMode(.screen)
                .clipped()
                .onAppear {
                    withAnimation(
                        .linear(duration: 2.5)
                        .repeatForever(autoreverses: false)
                    ) {
                        shimmerOffset = 400
                    }
                }
            )
            .clipped()
    }
}

extension View {
    func enchantGlow() -> some View {
        modifier(EnchantGlowModifier())
    }
}

// MARK: - Date helpers

extension String {
    var displayDate: String {
        let isoFormatter = ISO8601DateFormatter()
        isoFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let fallbackFormatter = ISO8601DateFormatter()

        let date = isoFormatter.date(from: self)
            ?? fallbackFormatter.date(from: self)
            ?? DateFormatter.yyyyMMdd.date(from: self)

        guard let date else { return self }
        return DateFormatter.display.string(from: date)
    }

    var toAge: String? {
        let isoFormatter = ISO8601DateFormatter()
        isoFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        let fallbackFormatter = ISO8601DateFormatter()

        let date = isoFormatter.date(from: self)
            ?? fallbackFormatter.date(from: self)
            ?? DateFormatter.yyyyMMdd.date(from: self)

        guard let date else { return nil }
        let years = Calendar.current.dateComponents([.year], from: date, to: Date()).year ?? 0
        let months = Calendar.current.dateComponents([.month], from: date, to: Date()).month ?? 0
        if years > 0 {
            return "\(years)y \(months % 12)m"
        }
        return "\(months)m"
    }
}

extension DateFormatter {
    static let yyyyMMdd: DateFormatter = {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()

    static let display: DateFormatter = {
        let f = DateFormatter()
        f.dateStyle = .medium
        return f
    }()

    static let apiDate: DateFormatter = {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()
}
