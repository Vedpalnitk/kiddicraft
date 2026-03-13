import SwiftUI

struct ContentView: View {
    @Environment(AuthService.self) private var authService
    @Environment(BiomeState.self) private var biomeState

    var body: some View {
        Group {
            if authService.isLoading && authService.currentUser == nil {
                // Splash / session restore
                ZStack {
                    biomeState.sky.ignoresSafeArea()
                    VStack(spacing: 16) {
                        IconBlock(systemName: "hammer.fill", color: MC.grassGreen, size: 64)
                        Text("KIDDICRAFT")
                            .mcHeading(size: 20)
                        ProgressView()
                            .tint(MC.textPrimary)
                    }
                }
            } else if authService.isLoggedIn {
                MainTabView()
            } else {
                LoginView()
            }
        }
        .animation(.easeInOut(duration: 0.3), value: authService.isLoggedIn)
    }
}
