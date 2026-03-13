import SwiftUI

// MARK: - XP Bar (below header)

struct XPBar: View {
    let totalXP: Int

    // XP thresholds per level
    private static let thresholds = [0, 5, 12, 22, 35, 50, 70, 95, 125, 160, 200, 250, 310, 380, 460, 550, 650, 770, 900, 1050]

    private var level: Int {
        for i in stride(from: Self.thresholds.count - 1, through: 0, by: -1) {
            if totalXP >= Self.thresholds[i] { return i + 1 }
        }
        return 1
    }

    private var currentLevelXP: Int {
        let lvl = level - 1
        return lvl < Self.thresholds.count ? Self.thresholds[lvl] : 0
    }

    private var nextLevelXP: Int {
        let lvl = level
        return lvl < Self.thresholds.count ? Self.thresholds[lvl] : Self.thresholds.last! + 200
    }

    private var progress: Double {
        let range = nextLevelXP - currentLevelXP
        guard range > 0 else { return 1.0 }
        return Double(totalXP - currentLevelXP) / Double(range)
    }

    var body: some View {
        HStack(spacing: 10) {
            // Level badge
            Text("\(level)")
                .font(.pixelDisplay(9))
                .foregroundStyle(MC.textPrimary)
                .frame(width: 28, height: 28)
                .background(MC.grassGreen)
                .overlay(
                    Rectangle()
                        .strokeBorder(Color(hex: 0x3A7A1E), lineWidth: 2)
                )

            // XP bar
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    // Track
                    Rectangle()
                        .fill(Color(hex: 0x1A1510))
                        .overlay(
                            Rectangle()
                                .strokeBorder(Color(hex: 0x2A2218), lineWidth: 2)
                        )

                    // Fill
                    Rectangle()
                        .fill(
                            LinearGradient(
                                colors: [Color(hex: 0x5CB830), Color(hex: 0x3A7A1E)],
                                startPoint: .top,
                                endPoint: .bottom
                            )
                        )
                        .frame(width: max(0, geo.size.width * progress))
                        // Inner highlight
                        .overlay(alignment: .top) {
                            Rectangle()
                                .fill(Color(hex: 0x7CCC48).opacity(0.6))
                                .frame(height: 2)
                        }
                        .overlay(alignment: .bottom) {
                            Rectangle()
                                .fill(Color(hex: 0x2A6012).opacity(0.6))
                                .frame(height: 2)
                        }
                        .animation(.easeOut(duration: 0.7), value: progress)
                }
            }
            .frame(height: 16)

            // XP text
            Text("\(totalXP)/\(nextLevelXP)")
                .font(.pixelDisplay(7))
                .foregroundStyle(Color(hex: 0x5CB830))
                .tracking(0.5)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 8)
        .background(MC.dirtBrown)
    }

    // MARK: - XP Calculation

    static func calculateXP(childCount: Int, growthCount: Int, schoolCount: Int, artCount: Int, milestoneCount: Int) -> Int {
        return childCount * 10 + growthCount * 3 + schoolCount * 5 + artCount * 4 + milestoneCount * 5
    }
}
