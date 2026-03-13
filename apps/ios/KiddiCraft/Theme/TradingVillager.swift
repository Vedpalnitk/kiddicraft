import SwiftUI

struct TradingVillager: View {
    @State private var isVisible = false
    @State private var showBubble = false
    @State private var bobOffset: CGFloat = 0
    @State private var currentTip = 0
    @State private var hasNotification = true

    private let tips = [
        "TAP THE + BUTTON TO ADD RECORDS!",
        "TRACK HEIGHT & WEIGHT IN GROWTH TAB",
        "SAVE ARTWORK IN THE ART GALLERY",
        "RECORD SCHOOL GRADES & NOTES",
        "ADD MILESTONES TO EARN STARS",
        "WRITE JOURNAL ENTRIES FOR MEMORIES",
        "SET REMINDERS FOR IMPORTANT DATES",
        "CHANGE YOUR BIOME IN SETTINGS!",
    ]

    var body: some View {
        VStack(alignment: .trailing, spacing: 0) {
            Spacer()

            if isVisible {
                VStack(spacing: 4) {
                    // Speech bubble
                    if showBubble {
                        Text(tips[currentTip])
                            .font(.pixelBody(12))
                            .foregroundStyle(MC.textPrimary)
                            .padding(10)
                            .block3D(variant: .dirt, borderWidth: 3, shadowHeight: 3)
                            .frame(maxWidth: 200)
                            .transition(.scale.combined(with: .opacity))
                    }

                    // Villager body (pixel art rectangles)
                    Button {
                        withAnimation(.spring(response: 0.3)) {
                            showBubble.toggle()
                            if showBubble {
                                hasNotification = false
                                currentTip = (currentTip + 1) % tips.count
                            }
                        }
                    } label: {
                        ZStack {
                            VStack(spacing: 0) {
                                // Head (brown)
                                Rectangle().fill(Color(hex: 0xA0785A))
                                    .frame(width: 24, height: 24)
                                    .overlay(
                                        // Eyes
                                        HStack(spacing: 6) {
                                            Rectangle().fill(Color(hex: 0x3D281A)).frame(width: 4, height: 4)
                                            Rectangle().fill(Color(hex: 0x3D281A)).frame(width: 4, height: 4)
                                        }
                                        .offset(y: 2)
                                    )
                                    .overlay(
                                        // Nose
                                        Rectangle().fill(Color(hex: 0x7A5A3C)).frame(width: 4, height: 6)
                                            .offset(y: 6)
                                    )

                                // Body (brown robe)
                                Rectangle().fill(Color(hex: 0x7A5A3C))
                                    .frame(width: 20, height: 20)
                            }
                            .overlay(
                                Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2)
                            )

                            // Notification dot
                            if hasNotification {
                                Circle()
                                    .fill(MC.redstone)
                                    .frame(width: 10, height: 10)
                                    .offset(x: 14, y: -22)
                            }
                        }
                    }
                    .buttonStyle(.plain)
                    .offset(y: bobOffset)
                }
                .padding(.trailing, 16)
                .padding(.bottom, 80)
                .transition(.move(edge: .trailing).combined(with: .opacity))
            }
        }
        .frame(maxWidth: .infinity, alignment: .trailing)
        .allowsHitTesting(isVisible)
        .onAppear {
            // Appear after 10 seconds
            DispatchQueue.main.asyncAfter(deadline: .now() + 10) {
                withAnimation(.spring(response: 0.5)) {
                    isVisible = true
                }
                startBobbing()
            }
        }
    }

    private func startBobbing() {
        withAnimation(
            .easeInOut(duration: 1.5)
            .repeatForever(autoreverses: true)
        ) {
            bobOffset = -6
        }
    }
}
