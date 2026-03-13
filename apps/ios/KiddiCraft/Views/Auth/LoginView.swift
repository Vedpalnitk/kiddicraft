import SwiftUI

struct LoginView: View {
    @Environment(AuthService.self) private var authService
    @State private var email = ""
    @State private var password = ""
    @State private var isLogin = true
    @State private var name = ""
    @State private var confirmPassword = ""

    private var canLogin: Bool {
        !email.isEmpty && !password.isEmpty
    }

    private var canRegister: Bool {
        !name.isEmpty && !email.isEmpty && !password.isEmpty && password == confirmPassword
    }

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [MC.loginGradientTop, MC.loginGradientBottom],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            ScrollView(showsIndicators: false) {
                VStack(spacing: 0) {
                    Spacer().frame(height: 60)

                    // Dirt-brown login card
                    VStack(spacing: 24) {
                        // Pickaxe icon block
                        IconBlock(systemName: "hammer.fill", color: MC.grassGreen, size: 72)

                        // Title
                        Text("KIDDICRAFT")
                            .font(.pixelDisplay(28))
                            .textCase(.uppercase)
                            .foregroundStyle(MC.textPrimary)
                            .tracking(4)

                        Text("Track Your Little Miner")
                            .font(.pixelBody(18))
                            .foregroundStyle(MC.textMuted)

                        // Login / Register toggle
                        HStack(spacing: 4) {
                            BlockToggleButton(
                                title: "LOGIN",
                                isActive: isLogin,
                                activeColor: MC.grassGreen
                            ) {
                                withAnimation(.easeInOut(duration: 0.15)) { isLogin = true }
                            }

                            BlockToggleButton(
                                title: "REGISTER",
                                isActive: !isLogin,
                                activeColor: MC.grassGreen
                            ) {
                                withAnimation(.easeInOut(duration: 0.15)) { isLogin = false }
                            }
                        }

                        // Form fields
                        VStack(spacing: 16) {
                            if !isLogin {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text("NAME")
                                        .font(.pixelDisplay(12))
                                        .foregroundStyle(MC.textPrimary)
                                        .tracking(2)
                                    BlockTextField(placeholder: "Your name", text: $name)
                                        .textInputAutocapitalization(.words)
                                }
                            }

                            VStack(alignment: .leading, spacing: 8) {
                                Text("EMAIL")
                                    .font(.pixelDisplay(12))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(MCType.titleLargeTracking)
                                BlockTextField(placeholder: "miner@kiddicraft.com", text: $email)
                                    .keyboardType(.emailAddress)
                            }

                            VStack(alignment: .leading, spacing: 8) {
                                Text("PASSWORD")
                                    .font(.pixelDisplay(12))
                                    .foregroundStyle(MC.textPrimary)
                                    .tracking(MCType.titleLargeTracking)
                                BlockTextField(placeholder: "Secret passphrase", text: $password, isSecure: true)
                            }

                            if !isLogin {
                                VStack(alignment: .leading, spacing: 8) {
                                    Text("CONFIRM PASSWORD")
                                        .font(.pixelDisplay(12))
                                        .foregroundStyle(MC.textPrimary)
                                        .tracking(2)
                                    BlockTextField(placeholder: "........", text: $confirmPassword, isSecure: true)

                                    if !confirmPassword.isEmpty && password != confirmPassword {
                                        Text("PASSWORDS DON'T MATCH")
                                            .font(.pixelDisplay(9))
                                            .foregroundStyle(MC.redstone)
                                    }
                                }
                            }
                        }

                        // Error message
                        if let error = authService.errorMessage {
                            Text(error.uppercased())
                                .font(.pixelDisplay(10))
                                .foregroundStyle(MC.textPrimary)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(14)
                                .block3D(
                                    bg: MC.redstone,
                                    border: MC.darkBrown,
                                    borderWidth: 3,
                                    shadowHeight: 3
                                )
                        }

                        // Submit button
                        if authService.isLoading {
                            ProgressView()
                                .tint(MC.grassGreen)
                                .frame(height: 52)
                        } else if isLogin {
                            PixelButton(title: "→  ENTER WORLD", color: MC.grassGreen, fontSize: 14) {
                                Task {
                                    await authService.login(email: email, password: password)
                                }
                            }
                            .opacity(canLogin ? 1.0 : 0.5)
                            .disabled(!canLogin)
                        } else {
                            PixelButton(title: "CREATE ACCOUNT", color: MC.grassGreen, fontSize: 14) {
                                Task {
                                    await authService.register(name: name, email: email, password: password)
                                }
                            }
                            .opacity(canRegister ? 1.0 : 0.5)
                            .disabled(!canRegister)
                        }
                    }
                    .padding(28)
                    .block3D(
                        bg: MC.dirtBrown,
                        border: MC.darkBrown,
                        borderWidth: 4,
                        shadowHeight: 8
                    )
                    .padding(.horizontal, 16)

                    Spacer().frame(height: 60)
                }
            }
        }
    }
}
