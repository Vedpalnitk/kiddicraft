import SwiftUI

struct ConfettiView: View {
    @Binding var trigger: Bool

    @State private var particles: [ConfettiParticle] = []

    var body: some View {
        TimelineView(.animation) { timeline in
            Canvas { context, size in
                let now = timeline.date.timeIntervalSinceReferenceDate
                for particle in particles {
                    let elapsed = now - particle.startTime
                    guard elapsed < 2.5 else { continue }

                    let gravity = 200.0
                    let x = size.width / 2 + particle.velocityX * elapsed
                    let y = size.height / 2 + particle.velocityY * elapsed + 0.5 * gravity * elapsed * elapsed
                    let opacity = max(0, 1.0 - elapsed / 2.5)

                    let rect = CGRect(x: x - 4, y: y - 6, width: 8, height: 12)
                    context.opacity = opacity
                    context.fill(Path(rect), with: .color(particle.color))
                }
            }
        }
        .allowsHitTesting(false)
        .onChange(of: trigger) {
            if trigger {
                burst()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                    trigger = false
                }
            }
        }
    }

    private func burst() {
        let colors: [Color] = [MC.grassGreen, MC.diamondCyan, MC.gold, MC.redstone, .white, .yellow, .orange]
        let now = Date().timeIntervalSinceReferenceDate
        particles = (0..<40).map { _ in
            ConfettiParticle(
                color: colors.randomElement()!,
                velocityX: CGFloat.random(in: -200...200),
                velocityY: CGFloat.random(in: -400 ... -100),
                startTime: now
            )
        }
    }
}

struct ConfettiParticle {
    let color: Color
    let velocityX: CGFloat
    let velocityY: CGFloat
    let startTime: TimeInterval
}
