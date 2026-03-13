import SwiftUI

// MARK: - Settings Tab Enum

enum SettingsTab: String, CaseIterable {
    case biome = "BIOME"
    case reminders = "REMINDERS"
    case timeline = "TIMELINE"
    case export = "EXPORT"
    case account = "ACCOUNT"

    var icon: String {
        switch self {
        case .biome: return "paintpalette.fill"
        case .reminders: return "bell.fill"
        case .timeline: return "clock.fill"
        case .export: return "arrow.down.doc.fill"
        case .account: return "person.fill"
        }
    }
}

// MARK: - Settings View

struct SettingsView: View {
    @Environment(AuthService.self) private var authService
    @Environment(BiomeState.self) private var biomeState
    @Environment(\.dismiss) private var dismiss
    var soundEngine: SoundEngine?
    var appState: AppState?
    @State private var selectedTab: SettingsTab = .biome

    var body: some View {
        ZStack {
            Color.black.opacity(0.9).ignoresSafeArea()

            VStack(spacing: 0) {
                // Header
                HStack {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 32, height: 32)
                    }
                    Spacer()
                    Text("SETTINGS")
                        .mcHeading(size: 12)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                // Tab bar
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        ForEach(SettingsTab.allCases, id: \.self) { tab in
                            Button {
                                withAnimation(.easeInOut(duration: 0.2)) { selectedTab = tab }
                            } label: {
                                HStack(spacing: 4) {
                                    Image(systemName: tab.icon)
                                        .font(.system(size: 10, weight: .bold))
                                    Text(tab.rawValue)
                                        .font(.pixelDisplay(7))
                                        .tracking(0.5)
                                }
                                .foregroundStyle(MC.textPrimary)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 7)
                                .background(selectedTab == tab ? MC.grassGreen : MC.inputBg)
                                .overlay(
                                    Rectangle()
                                        .strokeBorder(
                                            selectedTab == tab ? MC.textPrimary : MC.darkBrown,
                                            lineWidth: selectedTab == tab ? 3 : 2
                                        )
                                )
                                .offset(y: selectedTab == tab ? -2 : 0)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(.horizontal, 16)
                }
                .padding(.bottom, 12)

                // Tab content
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        switch selectedTab {
                        case .biome:
                            biomePageContent
                        case .reminders:
                            remindersPageContent
                        case .timeline:
                            timelinePageContent
                        case .export:
                            exportPageContent
                        case .account:
                            accountPageContent
                        }

                        Spacer().frame(height: 20)
                    }
                    .padding(.horizontal, 16)
                }
            }
        }
    }

    // MARK: - Biome Page

    private var biomePageContent: some View {
        VStack(spacing: 16) {
            // Biome selector
            VStack(spacing: 12) {
                Text("WORLD")
                    .mcHeading(size: 12)
                    .frame(maxWidth: .infinity, alignment: .leading)

                LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
                    ForEach(biomeDefinitions) { biome in
                        let isActive = biomeState.currentBiome.id == biome.id
                        Button {
                            biomeState.setBiome(biome.id)
                        } label: {
                            HStack(spacing: 6) {
                                Text(biome.emoji)
                                    .font(.system(size: 18))
                                Text(biome.name.uppercased())
                                    .font(.pixelDisplay(8))
                                    .foregroundStyle(isActive ? MC.textPrimary : MC.textMuted)
                                    .tracking(0.5)
                                if isActive {
                                    Image(systemName: "checkmark")
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundStyle(MC.textPrimary)
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 10)
                            .background(isActive ? MC.grassGreen : Color(hex: 0x5D402D))
                            .overlay(
                                Rectangle()
                                    .strokeBorder(
                                        isActive ? MC.textPrimary : MC.darkBrown,
                                        lineWidth: isActive ? 4 : 3
                                    )
                            )
                            .offset(y: isActive ? -2 : 0)
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .padding(16)
            .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)

            // Sound toggle
            if let sound = soundEngine {
                VStack(spacing: 12) {
                    Text("SOUND")
                        .mcHeading(size: 12)
                        .frame(maxWidth: .infinity, alignment: .leading)

                    HStack {
                        Image(systemName: sound.isMuted ? "speaker.slash.fill" : "speaker.wave.2.fill")
                            .font(.system(size: 18, weight: .bold))
                            .foregroundStyle(MC.textPrimary)

                        Text(sound.isMuted ? "MUTED" : "ON")
                            .font(.pixelDisplay(10))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(0.5)

                        Spacer()

                        Button {
                            sound.isMuted.toggle()
                        } label: {
                            Text(sound.isMuted ? "UNMUTE" : "MUTE")
                                .font(.pixelDisplay(8))
                                .foregroundStyle(MC.textPrimary)
                                .tracking(0.5)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 6)
                                .block3D(variant: sound.isMuted ? .redstone : .grass, borderWidth: 3, shadowHeight: 3)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(16)
                .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            }
        }
    }

    // MARK: - Reminders Page

    private var remindersPageContent: some View {
        VStack(spacing: 16) {
            if let child = appState?.selectedChild {
                RemindersPageView(childId: child.id)
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            } else {
                EmptyStateView(icon: "🔔", title: "SELECT A CHILD", subtitle: "Pick a child from the home screen first")
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            }
        }
    }

    // MARK: - Timeline Page

    private var timelinePageContent: some View {
        VStack(spacing: 16) {
            if let child = appState?.selectedChild {
                TimelinePageView(childId: child.id)
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            } else {
                EmptyStateView(icon: "📅", title: "SELECT A CHILD", subtitle: "Pick a child from the home screen first")
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            }
        }
    }

    // MARK: - Export Page

    private var exportPageContent: some View {
        VStack(spacing: 16) {
            if let state = appState {
                ExportView(children: state.children)
            } else {
                EmptyStateView(icon: "📄", title: "NO DATA", subtitle: "")
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
            }
        }
    }

    // MARK: - Account Page

    @State private var showChangePassword = false
    @State private var showDeleteConfirm = false
    @State private var currentPassword = ""
    @State private var newPassword = ""
    @State private var deletePassword = ""
    @State private var passwordMessage: String?
    @State private var passwordIsError = false
    @State private var isProcessing = false

    private var accountPageContent: some View {
        VStack(spacing: 16) {
            // User info card
            if let user = authService.currentUser {
                VStack(spacing: 12) {
                    IconBlock(systemName: "hammer.fill", color: MC.grassGreen, size: 48)

                    Text(user.name.uppercased())
                        .mcHeading(size: 14)

                    Text(user.email.uppercased())
                        .font(.pixelBody(14))
                        .foregroundStyle(MC.textMuted)
                }
                .frame(maxWidth: .infinity)
                .padding(20)
                .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 6)
            }

            // Change password
            VStack(spacing: 16) {
                Text("CHANGE PASSWORD")
                    .mcHeading(size: 12)
                    .frame(maxWidth: .infinity, alignment: .leading)

                VStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 6) {
                        FieldLabel(text: "CURRENT PASSWORD")
                        BlockTextField(placeholder: "........", text: $currentPassword, isSecure: true)
                    }
                    VStack(alignment: .leading, spacing: 6) {
                        FieldLabel(text: "NEW PASSWORD")
                        BlockTextField(placeholder: "........", text: $newPassword, isSecure: true)
                    }

                    if let msg = passwordMessage {
                        Text(msg.uppercased())
                            .font(.pixelBody(14))
                            .foregroundStyle(MC.textPrimary)
                            .padding(10)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .block3D(
                                bg: passwordIsError ? MC.redstone : MC.grassGreen,
                                border: MC.darkBrown,
                                borderWidth: 3,
                                shadowHeight: 3
                            )
                    }

                    if isProcessing {
                        ProgressView().tint(MC.grassGreen)
                    } else {
                        PixelButton(title: "UPDATE", color: MC.diamondCyan, fontSize: 10) {
                            updatePassword()
                        }
                    }
                }
            }
            .padding(16)
            .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 6)

            // Danger zone
            VStack(spacing: 16) {
                Text("DANGER ZONE")
                    .mcHeading(size: 12)
                    .foregroundStyle(MC.redstone)
                    .frame(maxWidth: .infinity, alignment: .leading)

                PixelButton(title: "LOGOUT", color: MC.stoneGray, fontSize: 10) {
                    authService.logout()
                    dismiss()
                }

                PixelButton(title: "DELETE ACCOUNT", color: MC.redstone, fontSize: 10) {
                    showDeleteConfirm = true
                }
            }
            .padding(16)
            .block3D(
                bg: MC.dirtBrown,
                border: MC.redstone,
                borderWidth: 4,
                shadowHeight: 6
            )
            .alert("DELETE ACCOUNT", isPresented: $showDeleteConfirm) {
                SecureField("Enter your password", text: $deletePassword)
                Button("Delete", role: .destructive) {
                    deleteAccount()
                }
                Button("Cancel", role: .cancel) {
                    deletePassword = ""
                }
            } message: {
                Text("This action cannot be undone. Enter your password to confirm.")
            }

            // App info
            VStack(spacing: 8) {
                Text("KIDDICRAFT")
                    .mcHeading(size: 12)
                Text("VERSION 1.0.0")
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                Text("BUILT WITH BLOCKS AND LOVE")
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
            }
            .frame(maxWidth: .infinity)
            .padding(16)
            .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 5)
        }
    }

    private func updatePassword() {
        guard !currentPassword.isEmpty, !newPassword.isEmpty else {
            passwordMessage = "Both fields are required"
            passwordIsError = true
            return
        }
        isProcessing = true
        passwordMessage = nil
        Task {
            do {
                try await authService.changePassword(current: currentPassword, new: newPassword)
                await MainActor.run {
                    passwordMessage = "Password updated successfully!"
                    passwordIsError = false
                    currentPassword = ""
                    newPassword = ""
                    isProcessing = false
                }
            } catch {
                await MainActor.run {
                    passwordMessage = error.localizedDescription
                    passwordIsError = true
                    isProcessing = false
                }
            }
        }
    }

    private func deleteAccount() {
        guard !deletePassword.isEmpty else { return }
        Task {
            do {
                try await authService.deleteAccount(password: deletePassword)
                await MainActor.run { dismiss() }
            } catch {}
        }
    }
}

// MARK: - Reminders Page

struct RemindersPageView: View {
    let childId: String
    @State private var reminders: [Reminder] = []
    @State private var isLoading = false
    @State private var filter: ReminderFilter = .all

    enum ReminderFilter: String, CaseIterable {
        case all = "ALL"
        case upcoming = "UPCOMING"
        case overdue = "OVERDUE"
        case done = "DONE"
    }

    private var filteredReminders: [Reminder] {
        let df = DateFormatter.yyyyMMdd
        let today = Calendar.current.startOfDay(for: Date())
        switch filter {
        case .all: return reminders
        case .upcoming:
            return reminders.filter { r in
                !r.completed && (r.dueDate.flatMap { df.date(from: $0) }.map { $0 >= today } ?? true)
            }
        case .overdue:
            return reminders.filter { r in
                !r.completed && (r.dueDate.flatMap { df.date(from: $0) }.map { $0 < today } ?? false)
            }
        case .done:
            return reminders.filter { $0.completed }
        }
    }

    var body: some View {
        VStack(spacing: 12) {
            HStack(spacing: 6) {
                ForEach(ReminderFilter.allCases, id: \.self) { f in
                    Button {
                        filter = f
                    } label: {
                        Text(f.rawValue)
                            .font(.pixelDisplay(7))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(0.5)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 5)
                            .background(filter == f ? MC.gold : MC.inputBg)
                            .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
                    }
                    .buttonStyle(.plain)
                }
            }

            if isLoading {
                ProgressView().tint(MC.textPrimary)
            } else if filteredReminders.isEmpty {
                EmptyStateView(icon: "🔔", title: "NO REMINDERS", subtitle: "")
            } else {
                ForEach(filteredReminders) { reminder in
                    ReminderCard(reminder: reminder) {
                        await toggleReminder(reminder)
                    } onDelete: {
                        await deleteReminder(reminder)
                    }
                }
            }
        }
        .task { await loadReminders() }
    }

    private func loadReminders() async {
        isLoading = true
        do {
            let loaded = try await APIService.shared.getReminders(childId: childId)
            await MainActor.run { reminders = loaded; isLoading = false }
        } catch {
            await MainActor.run { isLoading = false }
        }
    }

    private func toggleReminder(_ reminder: Reminder) async {
        let req = ReminderRequest(title: reminder.title, description: reminder.description, dueDate: reminder.dueDate, category: reminder.category, completed: !reminder.completed)
        if let updated = try? await APIService.shared.updateReminder(id: reminder.id, req) {
            await MainActor.run {
                if let idx = reminders.firstIndex(where: { $0.id == reminder.id }) {
                    reminders[idx] = updated
                }
            }
        }
    }

    private func deleteReminder(_ reminder: Reminder) async {
        try? await APIService.shared.deleteReminder(id: reminder.id)
        await MainActor.run { reminders.removeAll { $0.id == reminder.id } }
    }
}

// MARK: - Timeline Page

struct TimelinePageView: View {
    let childId: String
    @State private var growthRecords: [GrowthRecord] = []
    @State private var schoolRecords: [SchoolRecord] = []
    @State private var artRecords: [ArtRecord] = []
    @State private var milestones: [Milestone] = []
    @State private var isLoading = false
    @State private var filter: TimelineFilter = .all

    enum TimelineFilter: String, CaseIterable {
        case all = "ALL"
        case growth = "GROWTH"
        case school = "SCHOOL"
        case art = "ART"
        case stars = "STARS"
    }

    struct TimelineEntry: Identifiable {
        let id: String
        let title: String
        let date: String
        let icon: String
        let variant: BlockColorVariant
        let sortDate: Date
    }

    private var entries: [TimelineEntry] {
        var items: [TimelineEntry] = []
        let df = DateFormatter.yyyyMMdd

        if filter == .all || filter == .growth {
            for r in growthRecords {
                items.append(TimelineEntry(id: "g-\(r.id)", title: "Height/Weight recorded", date: r.date.displayDate, icon: "chart.line.uptrend.xyaxis", variant: .diamond, sortDate: df.date(from: r.date) ?? Date.distantPast))
            }
        }
        if filter == .all || filter == .school {
            for r in schoolRecords {
                items.append(TimelineEntry(id: "s-\(r.id)", title: r.title, date: r.date.displayDate, icon: "graduationcap.fill", variant: .gold, sortDate: df.date(from: r.date) ?? Date.distantPast))
            }
        }
        if filter == .all || filter == .art {
            for r in artRecords {
                items.append(TimelineEntry(id: "a-\(r.id)", title: r.title, date: r.date.displayDate, icon: "paintpalette.fill", variant: .grass, sortDate: df.date(from: r.date) ?? Date.distantPast))
            }
        }
        if filter == .all || filter == .stars {
            for m in milestones {
                items.append(TimelineEntry(id: "m-\(m.id)", title: m.title, date: m.date.displayDate, icon: "star.fill", variant: .redstone, sortDate: df.date(from: m.date) ?? Date.distantPast))
            }
        }

        return items.sorted { $0.sortDate > $1.sortDate }
    }

    var body: some View {
        VStack(spacing: 12) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(TimelineFilter.allCases, id: \.self) { f in
                        Button {
                            filter = f
                        } label: {
                            Text(f.rawValue)
                                .font(.pixelDisplay(7))
                                .foregroundStyle(MC.textPrimary)
                                .tracking(0.5)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 5)
                                .background(filter == f ? MC.diamondCyan : MC.inputBg)
                                .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }

            if isLoading {
                ProgressView().tint(MC.textPrimary)
            } else if entries.isEmpty {
                EmptyStateView(icon: "📅", title: "NO ACTIVITY", subtitle: "")
            } else {
                ForEach(entries) { item in
                    HStack(spacing: 12) {
                        Image(systemName: item.icon)
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 36, height: 36)
                            .background(Color(hex: 0x5A4832))
                            .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 3))

                        VStack(alignment: .leading, spacing: 2) {
                            Text(item.title.uppercased())
                                .font(.pixelDisplay(9))
                                .foregroundStyle(MC.textPrimary)
                                .tracking(0.5)
                                .lineLimit(1)
                            Text(item.date.uppercased())
                                .font(.pixelBody(12))
                                .foregroundStyle(MC.textMuted)
                        }
                        Spacer()
                    }
                    .padding(12)
                    .block3D(variant: item.variant, borderWidth: 4, shadowHeight: 5)
                }
            }
        }
        .task { await loadData() }
    }

    private func loadData() async {
        isLoading = true
        let gro = try? await APIService.shared.getGrowthRecords(childId: childId)
        let sch = try? await APIService.shared.getSchoolRecords(childId: childId)
        let art = try? await APIService.shared.getArtRecords(childId: childId)
        let mil = try? await APIService.shared.getMilestones(childId: childId)
        await MainActor.run {
            if let gro { growthRecords = gro }
            if let sch { schoolRecords = sch }
            if let art { artRecords = art }
            if let mil { milestones = mil }
            isLoading = false
        }
    }
}
