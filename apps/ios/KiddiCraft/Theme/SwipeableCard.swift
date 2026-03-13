import SwiftUI

struct SwipeableCard<Content: View>: View {
    var onEdit: (() -> Void)?
    var onDelete: (() -> Void)?
    @ViewBuilder var content: () -> Content

    @State private var offset: CGFloat = 0
    @State private var isOpen = false

    private let threshold: CGFloat = -120

    var body: some View {
        ZStack(alignment: .trailing) {
            // Action buttons behind
            HStack(spacing: 0) {
                Spacer()

                if let onEdit {
                    Button(action: {
                        withAnimation { offset = 0; isOpen = false }
                        onEdit()
                    }) {
                        Image(systemName: "pencil")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 60, height: .infinity)
                    }
                    .background(MC.diamondCyan)
                }

                if let onDelete {
                    Button(action: {
                        withAnimation { offset = 0; isOpen = false }
                        onDelete()
                    }) {
                        Image(systemName: "trash")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 60, height: .infinity)
                    }
                    .background(MC.redstone)
                }
            }

            // Main content
            content()
                .offset(x: offset)
                .gesture(
                    DragGesture()
                        .onChanged { value in
                            let translation = value.translation.width
                            if translation < 0 {
                                offset = translation
                            } else if isOpen {
                                offset = threshold + translation
                            }
                        }
                        .onEnded { value in
                            withAnimation(.spring(response: 0.3)) {
                                if offset < threshold {
                                    offset = threshold
                                    isOpen = true
                                } else {
                                    offset = 0
                                    isOpen = false
                                }
                            }
                        }
                )
        }
        .clipped()
    }
}
