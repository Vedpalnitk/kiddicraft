import SwiftUI

enum DayPhase: String {
    case midnight, dawn, sunrise, day, sunset, dusk
}

@Observable
final class DayNightCycle {
    var currentPhase: DayPhase = .day
    var progress: Double = 0.5

    private var timer: Timer?

    func start() {
        update()
        timer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak self] _ in
            self?.update()
        }
    }

    func stop() {
        timer?.invalidate()
    }

    private func update() {
        let hour = Calendar.current.component(.hour, from: Date())
        let minute = Calendar.current.component(.minute, from: Date())
        let totalMinutes = Double(hour * 60 + minute)
        progress = totalMinutes / 1440.0

        switch hour {
        case 0..<5: currentPhase = .midnight
        case 5..<7: currentPhase = .dawn
        case 7..<9: currentPhase = .sunrise
        case 9..<17: currentPhase = .day
        case 17..<19: currentPhase = .sunset
        case 19..<21: currentPhase = .dusk
        default: currentPhase = .midnight
        }
    }

    var skyTintColor: Color {
        switch currentPhase {
        case .midnight: return Color(hex: 0x0A0A2A).opacity(0.6)
        case .dawn: return Color(hex: 0x2A1A4A).opacity(0.3)
        case .sunrise: return Color(hex: 0xFF8C42).opacity(0.15)
        case .day: return Color.clear
        case .sunset: return Color(hex: 0xFF6B35).opacity(0.2)
        case .dusk: return Color(hex: 0x1A1A3A).opacity(0.4)
        }
    }

    var isNight: Bool {
        currentPhase == .midnight || currentPhase == .dusk || currentPhase == .dawn
    }
}

// MARK: - Sky Overlay

struct DayNightOverlay: View {
    let cycle: DayNightCycle

    var body: some View {
        ZStack {
            // Sky tint
            Rectangle()
                .fill(cycle.skyTintColor)
                .ignoresSafeArea()
                .allowsHitTesting(false)

            // Stars at night
            if cycle.isNight {
                StarsView()
                    .ignoresSafeArea()
                    .allowsHitTesting(false)
            }
        }
    }
}

// MARK: - Stars

struct StarsView: View {
    private let stars: [(x: CGFloat, y: CGFloat, size: CGFloat, delay: Double)] = {
        (0..<20).map { _ in
            (x: CGFloat.random(in: 0...1),
             y: CGFloat.random(in: 0...0.4),
             size: CGFloat.random(in: 2...4),
             delay: Double.random(in: 0...3))
        }
    }()

    var body: some View {
        GeometryReader { geo in
            ForEach(0..<stars.count, id: \.self) { i in
                let star = stars[i]
                TwinklingStar(size: star.size, delay: star.delay)
                    .position(
                        x: star.x * geo.size.width,
                        y: star.y * geo.size.height
                    )
            }
        }
    }
}

struct TwinklingStar: View {
    let size: CGFloat
    let delay: Double
    @State private var opacity: Double = 0.3

    var body: some View {
        Rectangle()
            .fill(Color.white)
            .frame(width: size, height: size)
            .opacity(opacity)
            .onAppear {
                withAnimation(
                    .easeInOut(duration: Double.random(in: 1.5...3))
                    .repeatForever(autoreverses: true)
                    .delay(delay)
                ) {
                    opacity = 1.0
                }
            }
    }
}
