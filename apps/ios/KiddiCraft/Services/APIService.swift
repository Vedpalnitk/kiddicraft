import Foundation

enum APIError: LocalizedError {
    case invalidURL
    case invalidResponse
    case serverError(Int, String?)
    case decodingError(Error)
    case networkError(Error)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .serverError(let code, let message):
            return message ?? "Server error (\(code))"
        case .decodingError(let error):
            return "Decoding error: \(error.localizedDescription)"
        case .networkError(let error):
            return error.localizedDescription
        }
    }
}

struct APIService {
    static let shared = APIService()

    #if targetEnvironment(simulator)
    private let baseURL = "http://localhost:6001/api"
    #else
    private let baseURL = "http://localhost:6001/api"
    #endif

    private let session: URLSession
    private let encoder: JSONEncoder
    private let decoder: JSONDecoder

    init() {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 30
        session = URLSession(configuration: config)
        encoder = JSONEncoder()
        decoder = JSONDecoder()
    }

    // MARK: - Generic Request

    func request<T: Decodable>(
        method: String,
        path: String,
        body: (any Encodable)? = nil
    ) async throws -> T {
        guard let url = URL(string: "\(baseURL)\(path)") else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        if let body {
            request.httpBody = try encoder.encode(AnyEncodable(body))
        }

        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            throw APIError.networkError(error)
        }

        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }

        guard (200...299).contains(httpResponse.statusCode) else {
            let message = Self.parseErrorMessage(from: data) ?? "Server error (\(httpResponse.statusCode))"
            throw APIError.serverError(httpResponse.statusCode, message)
        }

        do {
            return try decoder.decode(T.self, from: data)
        } catch {
            throw APIError.decodingError(error)
        }
    }

    func requestVoid(
        method: String,
        path: String,
        body: (any Encodable)? = nil
    ) async throws {
        guard let url = URL(string: "\(baseURL)\(path)") else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        if let body {
            request.httpBody = try encoder.encode(AnyEncodable(body))
        }

        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            throw APIError.networkError(error)
        }

        guard let httpResponse = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }

        guard (200...299).contains(httpResponse.statusCode) else {
            let message = Self.parseErrorMessage(from: data) ?? "Server error (\(httpResponse.statusCode))"
            throw APIError.serverError(httpResponse.statusCode, message)
        }
    }

    private static func parseErrorMessage(from data: Data) -> String? {
        guard let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            return String(data: data, encoding: .utf8)
        }
        return (json["error"] as? String) ?? (json["message"] as? String)
    }

    // MARK: - Auth

    func login(email: String, password: String) async throws -> User {
        try await request(method: "POST", path: "/auth/login", body: LoginRequest(email: email, password: password))
    }

    func register(name: String, email: String, password: String) async throws -> User {
        try await request(method: "POST", path: "/auth/register", body: RegisterRequest(name: name, email: email, password: password))
    }

    func getUser(id: String) async throws -> User {
        try await request(method: "GET", path: "/auth/user/\(id)")
    }

    func changePassword(userId: String, current: String, new: String) async throws {
        try await requestVoid(method: "PATCH", path: "/auth/user/\(userId)/password", body: ChangePasswordRequest(currentPassword: current, newPassword: new))
    }

    func deleteAccount(userId: String, password: String) async throws {
        try await requestVoid(method: "DELETE", path: "/auth/user/\(userId)", body: DeleteAccountRequest(password: password))
    }

    // MARK: - Children

    func getChildren() async throws -> [Child] {
        try await request(method: "GET", path: "/children")
    }

    func addChild(_ child: ChildRequest) async throws -> Child {
        try await request(method: "POST", path: "/children", body: child)
    }

    func updateChild(id: String, _ child: ChildRequest) async throws -> Child {
        try await request(method: "PATCH", path: "/children/\(id)", body: child)
    }

    func deleteChild(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/children/\(id)")
    }

    // MARK: - Growth

    func getGrowthRecords(childId: String) async throws -> [GrowthRecord] {
        try await request(method: "GET", path: "/children/\(childId)/growth")
    }

    func addGrowthRecord(childId: String, _ record: GrowthRequest) async throws -> GrowthRecord {
        try await request(method: "POST", path: "/children/\(childId)/growth", body: record)
    }

    func updateGrowthRecord(id: String, _ record: GrowthRequest) async throws -> GrowthRecord {
        try await request(method: "PATCH", path: "/growth/\(id)", body: record)
    }

    func deleteGrowthRecord(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/growth/\(id)")
    }

    // MARK: - School

    func getSchoolRecords(childId: String) async throws -> [SchoolRecord] {
        try await request(method: "GET", path: "/children/\(childId)/school")
    }

    func addSchoolRecord(childId: String, _ record: SchoolRequest) async throws -> SchoolRecord {
        try await request(method: "POST", path: "/children/\(childId)/school", body: record)
    }

    func updateSchoolRecord(id: String, _ record: SchoolRequest) async throws -> SchoolRecord {
        try await request(method: "PATCH", path: "/school/\(id)", body: record)
    }

    func deleteSchoolRecord(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/school/\(id)")
    }

    // MARK: - Art

    func getArtRecords(childId: String) async throws -> [ArtRecord] {
        try await request(method: "GET", path: "/children/\(childId)/art")
    }

    func addArtRecord(childId: String, _ record: ArtRequest) async throws -> ArtRecord {
        try await request(method: "POST", path: "/children/\(childId)/art", body: record)
    }

    func updateArtRecord(id: String, _ record: ArtRequest) async throws -> ArtRecord {
        try await request(method: "PATCH", path: "/art/\(id)", body: record)
    }

    func deleteArtRecord(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/art/\(id)")
    }

    // MARK: - Milestones

    func getMilestones(childId: String) async throws -> [Milestone] {
        try await request(method: "GET", path: "/children/\(childId)/milestones")
    }

    func addMilestone(childId: String, _ milestone: MilestoneRequest) async throws -> Milestone {
        try await request(method: "POST", path: "/children/\(childId)/milestones", body: milestone)
    }

    func deleteMilestone(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/milestones/\(id)")
    }

    // MARK: - Journal

    func getJournalEntries(childId: String) async throws -> [JournalEntry] {
        try await request(method: "GET", path: "/children/\(childId)/journal")
    }

    func addJournalEntry(childId: String, _ entry: JournalRequest) async throws -> JournalEntry {
        try await request(method: "POST", path: "/children/\(childId)/journal", body: entry)
    }

    func deleteJournalEntry(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/journal/\(id)")
    }

    // MARK: - Reminders

    func getReminders(childId: String) async throws -> [Reminder] {
        try await request(method: "GET", path: "/children/\(childId)/reminders")
    }

    func addReminder(childId: String, _ reminder: ReminderRequest) async throws -> Reminder {
        try await request(method: "POST", path: "/children/\(childId)/reminders", body: reminder)
    }

    func updateReminder(id: String, _ reminder: ReminderRequest) async throws -> Reminder {
        try await request(method: "PATCH", path: "/reminders/\(id)", body: reminder)
    }

    func deleteReminder(id: String) async throws {
        try await requestVoid(method: "DELETE", path: "/reminders/\(id)")
    }
}

// MARK: - AnyEncodable wrapper

private struct AnyEncodable: Encodable {
    private let _encode: (Encoder) throws -> Void

    init(_ wrapped: any Encodable) {
        _encode = { encoder in
            try wrapped.encode(to: encoder)
        }
    }

    func encode(to encoder: Encoder) throws {
        try _encode(encoder)
    }
}
