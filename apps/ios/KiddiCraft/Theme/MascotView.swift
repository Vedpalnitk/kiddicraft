import SwiftUI

enum MascotMood: String {
    case happy, excited, thinking, sleeping
}

struct MascotView: View {
    var mood: MascotMood = .happy
    var size: CGFloat = 48

    @State private var blinkOpacity: Double = 1.0
    @State private var showBubble = false
    @State private var bubbleText = ""

    private let phrases: [MascotMood: [String]] = [
        .happy: ["SSsss... JUST KIDDING!", "NICE DAY FOR TRACKING!"],
        .excited: ["WOW! GREAT JOB!", "ACHIEVEMENT UNLOCKED!"],
        .thinking: ["HMMMM...", "WHAT SHALL WE DO?"],
        .sleeping: ["ZZZ...", "SHHH..."],
    ]

    var body: some View {
        VStack(spacing: 4) {
            if showBubble {
                Text(bubbleText)
                    .font(.pixelBody(10))
                    .foregroundStyle(MC.textPrimary)
                    .padding(6)
                    .background(MC.dirtBrown)
                    .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
                    .transition(.scale.combined(with: .opacity))
            }

            // Creeper face
            Button {
                withAnimation(.spring(response: 0.3)) {
                    showBubble.toggle()
                    if showBubble {
                        bubbleText = (phrases[mood] ?? ["..."]).randomElement() ?? "..."
                    }
                }
            } label: {
                creeperFace
            }
            .buttonStyle(.plain)
        }
    }

    private var creeperFace: some View {
        let unit = size / 8
        return ZStack {
            // Base (green)
            Rectangle()
                .fill(Color(hex: 0x4CAF50))
                .frame(width: size, height: size)

            // Eyes
            VStack(spacing: unit) {
                HStack(spacing: unit * 2) {
                    Rectangle()
                        .fill(Color(hex: 0x1A1A1A))
                        .frame(width: unit * 2, height: unit * 2)
                        .opacity(blinkOpacity)
                    Rectangle()
                        .fill(Color(hex: 0x1A1A1A))
                        .frame(width: unit * 2, height: unit * 2)
                        .opacity(blinkOpacity)
                }

                // Mouth (sad/smile shape)
                VStack(spacing: 0) {
                    Rectangle()
                        .fill(Color(hex: 0x1A1A1A))
                        .frame(width: unit * 2, height: unit)
                    HStack(spacing: 0) {
                        Rectangle()
                            .fill(Color(hex: 0x1A1A1A))
                            .frame(width: unit, height: unit)
                        Rectangle().fill(.clear).frame(width: unit * 2, height: unit)
                        Rectangle()
                            .fill(Color(hex: 0x1A1A1A))
                            .frame(width: unit, height: unit)
                    }
                }
            }
            .offset(y: -unit * 0.5)

            // Sleeping eyes
            if mood == .sleeping {
                HStack(spacing: unit * 2) {
                    Rectangle().fill(Color(hex: 0x1A1A1A)).frame(width: unit * 2, height: unit * 0.5)
                    Rectangle().fill(Color(hex: 0x1A1A1A)).frame(width: unit * 2, height: unit * 0.5)
                }
                .offset(y: -unit * 2)
            }
        }
        .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
        .onAppear { startBlinking() }
    }

    private func startBlinking() {
        guard mood != .sleeping else { return }
        Timer.scheduledTimer(withTimeInterval: Double.random(in: 3...6), repeats: true) { _ in
            withAnimation(.easeInOut(duration: 0.1)) { blinkOpacity = 0 }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                withAnimation(.easeInOut(duration: 0.1)) { blinkOpacity = 1 }
            }
        }
    }
}
