import SwiftUI

// RegisterView is no longer needed as a separate view.
// Login/Register toggle is now built into LoginView.
// This file is kept to avoid breaking the Xcode project file references.

struct RegisterView: View {
    var body: some View {
        LoginView()
    }
}
