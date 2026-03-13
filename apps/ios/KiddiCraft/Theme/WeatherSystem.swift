import SwiftUI
import CoreLocation

// MARK: - Weather Types

enum WeatherType: String, CaseIterable {
    case clear, rain, thunder, snow
}

// MARK: - Weather Service

@Observable
final class WeatherService: NSObject, CLLocationManagerDelegate {
    var currentWeather: WeatherType = .clear
    var temperature: Int?
    var isLoading = false

    private var locationManager: CLLocationManager?
    private var lastFetch: Date?
    private let refreshInterval: TimeInterval = 1800 // 30 min

    func start() {
        locationManager = CLLocationManager()
        locationManager?.delegate = self
        locationManager?.desiredAccuracy = kCLLocationAccuracyKilometer
        locationManager?.requestWhenInUseAuthorization()
        locationManager?.requestLocation()

        // Start refresh timer
        Timer.scheduledTimer(withTimeInterval: refreshInterval, repeats: true) { [weak self] _ in
            self?.locationManager?.requestLocation()
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }
        fetchWeather(lat: location.coordinate.latitude, lon: location.coordinate.longitude)
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        // Fallback to random weather
        Task { @MainActor in
            currentWeather = WeatherType.allCases.randomElement() ?? .clear
        }
    }

    private func fetchWeather(lat: Double, lon: Double) {
        Task {
            do {
                let urlString = "https://api.open-meteo.com/v1/forecast?latitude=\(lat)&longitude=\(lon)&current_weather=true"
                guard let url = URL(string: urlString) else { return }
                let (data, _) = try await URLSession.shared.data(from: url)
                if let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let current = json["current_weather"] as? [String: Any],
                   let code = current["weathercode"] as? Int,
                   let temp = current["temperature"] as? Double {
                    await MainActor.run {
                        temperature = Int(temp)
                        currentWeather = Self.mapWMOCode(code)
                    }
                }
            } catch {
                await MainActor.run {
                    currentWeather = WeatherType.allCases.randomElement() ?? .clear
                }
            }
        }
    }

    private static func mapWMOCode(_ code: Int) -> WeatherType {
        switch code {
        case 0, 1, 2, 3: return .clear
        case 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82: return .rain
        case 95, 96, 99: return .thunder
        case 71, 73, 75, 77, 85, 86: return .snow
        default: return .clear
        }
    }
}

// MARK: - Weather Overlay

struct WeatherOverlayView: View {
    let weather: WeatherType

    var body: some View {
        ZStack {
            switch weather {
            case .rain:
                RainView()
            case .thunder:
                RainView()
                ThunderFlashView()
            case .snow:
                SnowView()
            case .clear:
                EmptyView()
            }
        }
        .allowsHitTesting(false)
    }
}

// MARK: - Rain Particles

struct RainView: View {
    @State private var drops: [(id: Int, x: CGFloat, delay: Double)] = {
        (0..<30).map { i in
            (id: i, x: CGFloat.random(in: 0...1), delay: Double.random(in: 0...1.5))
        }
    }()

    var body: some View {
        GeometryReader { geo in
            ForEach(drops, id: \.id) { drop in
                Rectangle()
                    .fill(Color(hex: 0x6EB5FF).opacity(0.5))
                    .frame(width: 2, height: CGFloat.random(in: 8...16))
                    .position(x: drop.x * geo.size.width, y: -10)
                    .modifier(FallingModifier(height: geo.size.height, delay: drop.delay))
            }
        }
    }
}

struct FallingModifier: ViewModifier {
    let height: CGFloat
    let delay: Double
    @State private var offset: CGFloat = 0

    func body(content: Content) -> some View {
        content
            .offset(y: offset)
            .onAppear {
                withAnimation(
                    .linear(duration: Double.random(in: 0.6...1.2))
                    .repeatForever(autoreverses: false)
                    .delay(delay)
                ) {
                    offset = height + 20
                }
            }
    }
}

// MARK: - Snow Particles

struct SnowView: View {
    @State private var flakes: [(id: Int, x: CGFloat, size: CGFloat, delay: Double)] = {
        (0..<25).map { i in
            (id: i, x: CGFloat.random(in: 0...1), size: CGFloat.random(in: 3...7), delay: Double.random(in: 0...3))
        }
    }()

    var body: some View {
        GeometryReader { geo in
            ForEach(flakes, id: \.id) { flake in
                Rectangle()
                    .fill(Color.white.opacity(0.7))
                    .frame(width: flake.size, height: flake.size)
                    .position(x: flake.x * geo.size.width, y: -10)
                    .modifier(FallingModifier(height: geo.size.height, delay: flake.delay))
            }
        }
    }
}

// MARK: - Thunder Flash

struct ThunderFlashView: View {
    @State private var flash = false

    var body: some View {
        Rectangle()
            .fill(Color.white.opacity(flash ? 0.3 : 0))
            .ignoresSafeArea()
            .onAppear {
                flashLoop()
            }
    }

    private func flashLoop() {
        let delay = Double.random(in: 4...12)
        DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
            withAnimation(.easeIn(duration: 0.1)) { flash = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                withAnimation(.easeOut(duration: 0.2)) { flash = false }
                flashLoop()
            }
        }
    }
}

// MARK: - Weather Badge

struct WeatherBadge: View {
    let weather: WeatherType
    let temperature: Int?

    private var icon: String {
        switch weather {
        case .clear: return "sun.max.fill"
        case .rain: return "cloud.rain.fill"
        case .thunder: return "cloud.bolt.fill"
        case .snow: return "cloud.snow.fill"
        }
    }

    var body: some View {
        HStack(spacing: 4) {
            Image(systemName: icon)
                .font(.system(size: 14, weight: .bold))
                .foregroundStyle(MC.textPrimary)
            if let temp = temperature {
                Text("\(temp)\u{00B0}")
                    .font(.pixelDisplay(7))
                    .foregroundStyle(MC.textPrimary)
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 4)
        .block3D(variant: .stone, borderWidth: 2, shadowHeight: 2)
    }
}
