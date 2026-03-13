import SwiftUI

struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ uiViewController: UIActivityViewController, context: Context) {}
}

struct ShareButton: View {
    let items: [Any]
    @State private var showShare = false

    var body: some View {
        SmallBlockButton(systemImage: "square.and.arrow.up", color: MC.diamondCyan) {
            showShare = true
        }
        .sheet(isPresented: $showShare) {
            ShareSheet(items: items)
        }
    }
}
