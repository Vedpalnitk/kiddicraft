import SwiftUI

// MARK: - Biome System (matches web biome-theme.tsx)

enum BiomeId: String, CaseIterable, Identifiable {
    case forest, desert, ocean, nether
    var id: String { rawValue }
}

struct BiomeColors {
    let sky: Color
    let headerBg: Color
    let headerBorder: Color
    let navBg: Color
    let navBorder: Color
}

struct BiomeDefinition: Identifiable {
    let id: BiomeId
    let name: String
    let emoji: String
    let colors: BiomeColors
}

let biomeDefinitions: [BiomeDefinition] = [
    BiomeDefinition(
        id: .forest,
        name: "Forest",
        emoji: "🌲",
        colors: BiomeColors(
            sky: Color(hex: 0x3DBFE2),          // oklch(0.75 0.12 220)
            headerBg: Color(hex: 0x774826),      // oklch(0.45 0.08 55)
            headerBorder: Color(hex: 0x3D281A),  // oklch(0.3 0.04 55)
            navBg: Color(hex: 0x774826),         // oklch(0.45 0.08 55)
            navBorder: Color(hex: 0x3D281A)      // oklch(0.3 0.04 55)
        )
    ),
    BiomeDefinition(
        id: .desert,
        name: "Desert",
        emoji: "🏜️",
        colors: BiomeColors(
            sky: Color(hex: 0xE0BF89),           // oklch(0.82 0.08 80)
            headerBg: Color(hex: 0x966626),      // oklch(0.55 0.1 70)
            headerBorder: Color(hex: 0x653D10),  // oklch(0.4 0.08 65)
            navBg: Color(hex: 0x966626),         // oklch(0.55 0.1 70)
            navBorder: Color(hex: 0x653D10)      // oklch(0.4 0.08 65)
        )
    ),
    BiomeDefinition(
        id: .ocean,
        name: "Ocean",
        emoji: "🌊",
        colors: BiomeColors(
            sky: Color(hex: 0x008EC8),           // oklch(0.6 0.15 230)
            headerBg: Color(hex: 0x003F69),      // oklch(0.35 0.1 240)
            headerBorder: Color(hex: 0x002443),  // oklch(0.25 0.08 240)
            navBg: Color(hex: 0x003F69),         // oklch(0.35 0.1 240)
            navBorder: Color(hex: 0x002443)      // oklch(0.25 0.08 240)
        )
    ),
    BiomeDefinition(
        id: .nether,
        name: "Nether",
        emoji: "🔥",
        colors: BiomeColors(
            sky: Color(hex: 0x5C0109),           // oklch(0.3 0.12 25)
            headerBg: Color(hex: 0x400B15),      // oklch(0.25 0.08 15)
            headerBorder: Color(hex: 0x260409),  // oklch(0.18 0.06 15)
            navBg: Color(hex: 0x400B15),         // oklch(0.25 0.08 15)
            navBorder: Color(hex: 0x260409)      // oklch(0.18 0.06 15)
        )
    ),
]

// MARK: - Biome State (Observable, persisted to UserDefaults)

@Observable
final class BiomeState {
    var currentBiome: BiomeDefinition

    init() {
        let savedId = UserDefaults.standard.string(forKey: "kiddicraft-biome") ?? "forest"
        let biomeId = BiomeId(rawValue: savedId) ?? .forest
        currentBiome = biomeDefinitions.first { $0.id == biomeId } ?? biomeDefinitions[0]
    }

    func setBiome(_ id: BiomeId) {
        currentBiome = biomeDefinitions.first { $0.id == id } ?? biomeDefinitions[0]
        UserDefaults.standard.set(id.rawValue, forKey: "kiddicraft-biome")
    }

    var sky: Color { currentBiome.colors.sky }
    var headerBg: Color { currentBiome.colors.headerBg }
    var headerBorder: Color { currentBiome.colors.headerBorder }
    var navBg: Color { currentBiome.colors.navBg }
    var navBorder: Color { currentBiome.colors.navBorder }
}
