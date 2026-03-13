import Foundation
import SwiftUI

@Observable
final class AuthService {
    var currentUser: User?
    var isLoading = false
    var errorMessage: String?

    @ObservationIgnored
    @AppStorage("kiddicraft_user_id") private var storedUserId: String = ""

    var isLoggedIn: Bool {
        currentUser != nil
    }

    private let api = APIService.shared

    init() {
        if !storedUserId.isEmpty {
            Task {
                await restoreSession()
            }
        }
    }

    @MainActor
    func restoreSession() async {
        guard !storedUserId.isEmpty else { return }
        isLoading = true
        do {
            currentUser = try await api.getUser(id: storedUserId)
        } catch {
            storedUserId = ""
            currentUser = nil
        }
        isLoading = false
    }

    @MainActor
    func login(email: String, password: String) async {
        isLoading = true
        errorMessage = nil
        do {
            let user = try await api.login(email: email, password: password)
            currentUser = user
            storedUserId = user.id
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    @MainActor
    func register(name: String, email: String, password: String) async {
        isLoading = true
        errorMessage = nil
        do {
            let user = try await api.register(name: name, email: email, password: password)
            currentUser = user
            storedUserId = user.id
        } catch {
            errorMessage = error.localizedDescription
        }
        isLoading = false
    }

    @MainActor
    func logout() {
        currentUser = nil
        storedUserId = ""
    }

    @MainActor
    func changePassword(current: String, new: String) async throws {
        guard let userId = currentUser?.id else { return }
        try await api.changePassword(userId: userId, current: current, new: new)
    }

    @MainActor
    func deleteAccount(password: String) async throws {
        guard let userId = currentUser?.id else { return }
        try await api.deleteAccount(userId: userId, password: password)
        logout()
    }
}
