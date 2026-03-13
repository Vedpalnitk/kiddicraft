import SwiftUI

// MARK: - 8x8 Pixel Minecraft Character Heads

struct PixelAvatar: View {
    let character: PixelCharacter
    var size: CGFloat = 32

    var body: some View {
        let pixelSize = size / 8
        Canvas { context, _ in
            let grid = character.grid
            let colors = character.colors
            for row in 0..<8 {
                for col in 0..<8 {
                    let char = grid[row][col]
                    if let color = colors[char] {
                        let rect = CGRect(
                            x: CGFloat(col) * pixelSize,
                            y: CGFloat(row) * pixelSize,
                            width: pixelSize + 0.5, // slight overlap to avoid gaps
                            height: pixelSize + 0.5
                        )
                        context.fill(Path(rect), with: .color(color))
                    }
                }
            }
        }
        .frame(width: size, height: size)
    }
}

// MARK: - Character Definitions

struct PixelCharacter: Identifiable {
    let id: String
    let name: String
    let grid: [[Character]]
    let colors: [Character: Color]

    static let all: [PixelCharacter] = [steve, alex, creeper, skeleton, enderman, pig, zombie, blaze]

    static let steve = PixelCharacter(
        id: "steve", name: "Steve",
        grid: [
            Array("..BBBB.."),
            Array(".BBBBBF."),
            Array("FFSSWSSF"),
            Array("FSSSSSSS"),
            Array("FSSWWSSF"),
            Array(".SSSSSS."),
            Array("..SBBS.."),
            Array("..BBBB..")
        ],
        colors: [
            "B": Color(hex: 0x6B3A1F),
            "S": Color(hex: 0xC8956C),
            "W": Color(hex: 0xFFFFFF),
            "F": Color(hex: 0x6B3A1F)
        ]
    )

    static let alex = PixelCharacter(
        id: "alex", name: "Alex",
        grid: [
            Array("..BBBB.."),
            Array(".BBBBBG."),
            Array("FFAAWAA."),
            Array("FAAAAAAF"),
            Array("FAAWWAA."),
            Array(".AAAAAA."),
            Array("..ABBA.."),
            Array("..BBBB..")
        ],
        colors: [
            "B": Color(hex: 0xA0522D),
            "A": Color(hex: 0xF5C6A0),
            "W": Color(hex: 0xFFFFFF),
            "G": Color(hex: 0x4A8C3F),
            "F": Color(hex: 0xA0522D)
        ]
    )

    static let creeper = PixelCharacter(
        id: "creeper", name: "Creeper",
        grid: [
            Array("GGGGGGGG"),
            Array("GDDGGDDG"),
            Array("GDDGGDDG"),
            Array("GGGDDGGG"),
            Array("GGDDDDGG"),
            Array("GGDDDDGG"),
            Array("GGDGGDGG"),
            Array("GGGGGGGG")
        ],
        colors: [
            "G": Color(hex: 0x4CAF50),
            "D": Color(hex: 0x1B5E20)
        ]
    )

    static let skeleton = PixelCharacter(
        id: "skeleton", name: "Skeleton",
        grid: [
            Array("LLLLLLLL"),
            Array("LDDLLDDL"),
            Array("LDDLLDDL"),
            Array("LLLLLLLL"),
            Array("LLDDDDLL"),
            Array("LDDDDDLL"),
            Array("LLDDDDLL"),
            Array("LLLLLLLL")
        ],
        colors: [
            "L": Color(hex: 0xE0E0E0),
            "D": Color(hex: 0x424242)
        ]
    )

    static let enderman = PixelCharacter(
        id: "enderman", name: "Enderman",
        grid: [
            Array("DDDDDDDD"),
            Array("DDDDDDDD"),
            Array("DPPDPPDD"),
            Array("DPPDPPDD"),
            Array("DDDDDDDD"),
            Array("DDDDDDDD"),
            Array("DDDDDDDD"),
            Array("DDDDDDDD")
        ],
        colors: [
            "D": Color(hex: 0x1A1A2E),
            "P": Color(hex: 0xE040FB)
        ]
    )

    static let pig = PixelCharacter(
        id: "pig", name: "Pig",
        grid: [
            Array("PPPPPPPP"),
            Array("PBBPPBBP"),
            Array("PBBPPBBP"),
            Array("PPPPPPPP"),
            Array("PPDRRDPP"),
            Array("PPDRRDPP"),
            Array("PPPPPPPP"),
            Array("PPPPPPPP")
        ],
        colors: [
            "P": Color(hex: 0xF8BBD0),
            "B": Color(hex: 0x1A1A1A),
            "R": Color(hex: 0xE48F9A),
            "D": Color(hex: 0xE48F9A)
        ]
    )

    static let zombie = PixelCharacter(
        id: "zombie", name: "Zombie",
        grid: [
            Array("DDDDDDDD"),
            Array("DBBDDBBG"),
            Array("DBBDDBBD"),
            Array("DGGGGGGG"),
            Array("GDDDDDGG"),
            Array("GGDDDDGG"),
            Array("GGDGGDGG"),
            Array("GGGGGGGG")
        ],
        colors: [
            "D": Color(hex: 0x2E5B1E),
            "G": Color(hex: 0x5B8C3E),
            "B": Color(hex: 0x1A1A1A)
        ]
    )

    static let blaze = PixelCharacter(
        id: "blaze", name: "Blaze",
        grid: [
            Array("OOYYYOOO"),
            Array("OBBOOBBM"),
            Array("OBBOOBBM"),
            Array("OOYYYOOO"),
            Array("OOYYYYOO"),
            Array("OOYOOYOO"),
            Array("OOYYYOOO"),
            Array("OOOOOOOO")
        ],
        colors: [
            "O": Color(hex: 0xFF8F00),
            "Y": Color(hex: 0xFFD54F),
            "B": Color(hex: 0x1A1A1A),
            "M": Color(hex: 0xFF8F00)
        ]
    )
}

// MARK: - Letter Avatars (colored squares A-Z)

struct LetterAvatar: View {
    let letter: Character
    var size: CGFloat = 32

    private static let colors: [Color] = [
        Color(hex: 0xE53935), Color(hex: 0xD81B60), Color(hex: 0x8E24AA),
        Color(hex: 0x5E35B1), Color(hex: 0x3949AB), Color(hex: 0x1E88E5),
        Color(hex: 0x039BE5), Color(hex: 0x00ACC1), Color(hex: 0x00897B),
        Color(hex: 0x43A047), Color(hex: 0x7CB342), Color(hex: 0xC0CA33),
        Color(hex: 0xFDD835), Color(hex: 0xFFB300), Color(hex: 0xFB8C00),
        Color(hex: 0xF4511E), Color(hex: 0x6D4C41), Color(hex: 0x546E7A),
        Color(hex: 0xE53935), Color(hex: 0xD81B60), Color(hex: 0x8E24AA),
        Color(hex: 0x5E35B1), Color(hex: 0x3949AB), Color(hex: 0x1E88E5),
        Color(hex: 0x039BE5), Color(hex: 0x00ACC1)
    ]

    private var color: Color {
        let index = Int(letter.asciiValue ?? 65) - 65
        return Self.colors[min(max(index, 0), Self.colors.count - 1)]
    }

    var body: some View {
        Text(String(letter))
            .font(.system(size: size * 0.5, weight: .bold))
            .foregroundStyle(.white)
            .frame(width: size, height: size)
            .background(color)
            .overlay(
                Rectangle()
                    .strokeBorder(MC.darkBrown, lineWidth: 2)
            )
    }
}

// MARK: - Avatar View (picks pixel character or letter fallback)

struct AvatarView: View {
    let avatar: String?
    let name: String
    var size: CGFloat = 32

    var body: some View {
        if let avatar = avatar, let character = PixelCharacter.all.first(where: { $0.id == avatar.lowercased() }) {
            PixelAvatar(character: character, size: size)
                .overlay(
                    Rectangle()
                        .strokeBorder(MC.darkBrown, lineWidth: 2)
                )
        } else {
            let letter = name.first ?? "?"
            LetterAvatar(letter: letter, size: size)
        }
    }
}
