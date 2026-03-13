import Foundation

// MARK: - Auth

struct User: Codable, Identifiable, Equatable {
    let id: String
    let name: String
    let email: String
}

struct LoginRequest: Codable {
    let email: String
    let password: String
}

struct RegisterRequest: Codable {
    let name: String
    let email: String
    let password: String
}

struct ChangePasswordRequest: Codable {
    let currentPassword: String
    let newPassword: String
}

struct DeleteAccountRequest: Codable {
    let password: String
}

// MARK: - Child

struct Child: Codable, Identifiable, Equatable {
    let id: String
    let name: String
    let nickname: String?
    let birthDate: String?
    let avatar: String?
    let favoriteColor: String?
}

struct ChildRequest: Codable {
    let name: String
    let nickname: String?
    let birthDate: String?
    let avatar: String?
    let favoriteColor: String?
}

// MARK: - Growth

struct GrowthRecord: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let date: String
    let height: Double?
    let weight: Double?
    let notes: String?
}

struct GrowthRequest: Codable {
    let date: String
    let height: Double?
    let weight: Double?
    let notes: String?
}

// MARK: - School

struct SchoolRecord: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let date: String
    let title: String
    let grade: String?
    let subject: String?
    let teacherNotes: String?
    let folder: String?
}

struct SchoolRequest: Codable {
    let date: String
    let title: String
    let grade: String?
    let subject: String?
    let teacherNotes: String?
    let folder: String?
}

// MARK: - Art

struct ArtRecord: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let date: String
    let title: String
    let description: String?
    let imageUrl: String?
    let category: String?
    let folder: String?
}

struct ArtRequest: Codable {
    let date: String
    let title: String
    let description: String?
    let imageUrl: String?
    let category: String?
    let folder: String?
}

// MARK: - Milestones

struct Milestone: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let date: String
    let title: String
    let description: String?
    let category: String?
    let icon: String?
    let folder: String?
}

struct MilestoneRequest: Codable {
    let date: String
    let title: String
    let description: String?
    let category: String?
    let icon: String?
    let folder: String?
}

// MARK: - Journal

struct JournalEntry: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let date: String
    let title: String
    let content: String?
    let mood: String?
    let folder: String?
}

struct JournalRequest: Codable {
    let date: String
    let title: String
    let content: String?
    let mood: String?
    let folder: String?
}

// MARK: - Reminders

struct Reminder: Codable, Identifiable, Equatable {
    let id: String
    let childId: String
    let title: String
    let description: String?
    let dueDate: String?
    let category: String?
    let completed: Bool

    // Backend returns completed as 0/1 integer, not true/false
    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        id = try container.decode(String.self, forKey: .id)
        childId = try container.decode(String.self, forKey: .childId)
        title = try container.decode(String.self, forKey: .title)
        description = try container.decodeIfPresent(String.self, forKey: .description)
        dueDate = try container.decodeIfPresent(String.self, forKey: .dueDate)
        category = try container.decodeIfPresent(String.self, forKey: .category)
        // Handle both Bool (true/false) and Int (0/1)
        if let boolVal = try? container.decode(Bool.self, forKey: .completed) {
            completed = boolVal
        } else if let intVal = try? container.decode(Int.self, forKey: .completed) {
            completed = intVal != 0
        } else {
            completed = false
        }
    }
}

struct ReminderRequest: Codable {
    let title: String
    let description: String?
    let dueDate: String?
    let category: String?
    let completed: Bool?
}
