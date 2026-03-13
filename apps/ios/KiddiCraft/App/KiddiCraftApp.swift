import SwiftUI

@main
struct KiddiCraftApp: App {
    @State private var authService = AuthService()
    @State private var biomeState = BiomeState()
    @State private var soundEngine = SoundEngine()
    @State private var achievementManager = AchievementManager()
    @State private var weatherService = WeatherService()
    @State private var dayNightCycle = DayNightCycle()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(authService)
                .environment(biomeState)
                .environment(soundEngine)
                .environment(achievementManager)
                .environment(weatherService)
                .environment(dayNightCycle)
        }
    }
}
