import SwiftUI

struct JournalSection: View {
    let entries: [JournalEntry]
    let isLoading: Bool
    var onDelete: (JournalEntry) -> Void

    private let moodEmojis: [String: String] = [
        "happy": "😊",
        "sad": "😢",
        "excited": "🤩",
        "angry": "😠",
        "calm": "😌",
        "silly": "🤪",
        "tired": "😴",
        "proud": "🥹",
        "scared": "😨",
        "loved": "🥰"
    ]

    var body: some View {
        VStack(spacing: 12) {
            if isLoading {
                ProgressView().tint(MC.textPrimary).padding(.top, 40)
            } else if entries.isEmpty {
                EmptyStateView(
                    icon: "📖",
                    title: "NO JOURNAL ENTRIES",
                    subtitle: "WRITE ABOUT YOUR CHILD'S DAY AND MOODS"
                )
            } else {
                ForEach(entries) { entry in
                    VStack(alignment: .leading, spacing: 10) {
                        HStack(spacing: 10) {
                            if let mood = entry.mood {
                                Text(moodEmojis[mood.lowercased()] ?? "📝")
                                    .font(.system(size: 28))
                            }

                            VStack(alignment: .leading, spacing: 3) {
                                Text(entry.title.uppercased())
                                    .font(.pixelDisplay(10))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(0.5)

                                Text(entry.date.displayDate.uppercased())
                                    .font(.pixelBody(12))
                                    .foregroundStyle(MC.textMuted)
                            }

                            Spacer()

                            SmallBlockButton(systemImage: "trash", color: MC.redstone) {
                                onDelete(entry)
                            }
                        }

                        if let mood = entry.mood, !mood.isEmpty {
                            Text(mood.uppercased())
                                .font(.pixelDisplay(7))
                                .foregroundStyle(MC.dirtBrown)
                                .tracking(0.5)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(MC.dirtBrown.opacity(0.2))
                                .overlay(
                                    Rectangle()
                                        .strokeBorder(MC.dirtBrown.opacity(0.4), lineWidth: 2)
                                )
                        }

                        if let content = entry.content, !content.isEmpty {
                            Text(content.uppercased())
                                .font(.pixelBody(14))
                                .foregroundStyle(MC.textMuted)
                                .lineLimit(4)
                        }
                    }
                    .padding(14)
                    .block3D(
                        bg: MC.dirtBrown,
                        border: MC.darkBrown,
                        borderWidth: 4,
                        shadowHeight: 5
                    )
                    .padding(.horizontal, 16)
                }
            }
        }
    }
}
