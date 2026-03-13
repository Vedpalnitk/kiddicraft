import SwiftUI
import AVFoundation

@Observable
final class SoundEngine {
    var isMuted: Bool {
        didSet { UserDefaults.standard.set(isMuted, forKey: "kiddicraft-sound-muted") }
    }

    private var audioEngine: AVAudioEngine?

    init() {
        isMuted = UserDefaults.standard.bool(forKey: "kiddicraft-sound-muted")
    }

    func play(_ sound: GameSound) {
        guard !isMuted else { return }

        Task.detached { [weak self] in
            self?.synthesize(sound)
        }
    }

    private func synthesize(_ sound: GameSound) {
        let engine = AVAudioEngine()
        let player = AVAudioPlayerNode()
        engine.attach(player)

        let sampleRate: Double = 44100
        let format = AVAudioFormat(standardFormatWithSampleRate: sampleRate, channels: 1)!
        engine.connect(player, to: engine.mainMixerNode, format: format)

        let duration = sound.duration
        let frameCount = AVAudioFrameCount(sampleRate * duration)
        guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameCount) else { return }
        buffer.frameLength = frameCount

        let data = buffer.floatChannelData![0]
        for i in 0..<Int(frameCount) {
            let t = Double(i) / sampleRate
            let envelope = max(0, 1.0 - t / duration)
            let sample: Float

            switch sound {
            case .blockPlace:
                sample = Float(sin(2.0 * .pi * 440 * t) * envelope * 0.3)
            case .blockBreak:
                sample = Float(sin(2.0 * .pi * 220 * t) * envelope * 0.3)
            case .tabClick:
                sample = Float(sin(2.0 * .pi * 660 * t) * envelope * 0.15)
            case .achievement:
                let freq = 440 + 220 * t / duration
                sample = Float(sin(2.0 * .pi * freq * t) * envelope * 0.3)
            case .xpOrb:
                let freq = 880 + 440 * sin(t * 10)
                sample = Float(sin(2.0 * .pi * freq * t) * envelope * 0.2)
            }

            data[i] = sample
        }

        do {
            try engine.start()
            player.scheduleBuffer(buffer) {
                engine.stop()
            }
            player.play()
            // Keep reference alive for duration
            Thread.sleep(forTimeInterval: duration + 0.1)
        } catch {}
    }
}

enum GameSound {
    case blockPlace, blockBreak, tabClick, achievement, xpOrb

    var duration: Double {
        switch self {
        case .blockPlace: return 0.15
        case .blockBreak: return 0.2
        case .tabClick: return 0.08
        case .achievement: return 0.5
        case .xpOrb: return 0.15
        }
    }
}
