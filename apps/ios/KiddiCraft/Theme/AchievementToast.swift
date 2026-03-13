import SwiftUI

@Observable
final class AchievementManager {
    var isShowing = false
    var title = ""
    var description = ""

    func showAchievement(title: String, description: String) {
        self.title = title
        self.description = description
        withAnimation(.spring(response: 0.4, dampingFraction: 0.7)) {
            isShowing = true
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 4) {
            withAnimation(.easeOut(duration: 0.3)) {
                self.isShowing = false
            }
        }
    }
}

struct AchievementToastOverlay: View {
    let manager: AchievementManager
    var soundEngine: SoundEngine?

    var body: some View {
        VStack {
            if manager.isShowing {
                HStack(spacing: 12) {
                    Image(systemName: "trophy.fill")
                        .font(.system(size: 24, weight: .bold))
                        .foregroundStyle(MC.gold)

                    VStack(alignment: .leading, spacing: 2) {
                        Text(manager.title.uppercased())
                            .font(.pixelDisplay(9))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(0.5)

                        Text(manager.description.uppercased())
                            .font(.pixelBody(12))
                            .foregroundStyle(MC.textMuted)
                            .lineLimit(2)
                    }

                    Spacer()
                }
                .padding(14)
                .block3D(variant: .gold, borderWidth: 4, shadowHeight: 5)
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .transition(.move(edge: .top).combined(with: .opacity))
                .onAppear {
                    soundEngine?.play(.achievement)
                }
            }

            Spacer()
        }
        .allowsHitTesting(false)
    }
}
