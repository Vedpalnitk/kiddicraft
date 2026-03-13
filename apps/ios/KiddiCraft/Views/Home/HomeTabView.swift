import SwiftUI

// MARK: - App State (shared across tabs)

@Observable
final class AppState {
    var children: [Child] = []
    var selectedChild: Child?
    var isLoadingChildren = false
    var growthCount = 0
    var schoolCount = 0
    var artCount = 0
    var milestoneCount = 0

    func loadChildren() async {
        isLoadingChildren = true
        do {
            let loaded = try await APIService.shared.getChildren()
            await MainActor.run {
                children = loaded
                if selectedChild == nil || !loaded.contains(where: { $0.id == selectedChild?.id }) {
                    selectedChild = loaded.first
                }
                isLoadingChildren = false
            }
        } catch {
            await MainActor.run {
                isLoadingChildren = false
            }
        }
    }
}

// MARK: - Main Tab Container with custom tab bar

struct MainTabView: View {
    @Environment(AuthService.self) private var authService
    @Environment(BiomeState.self) private var biomeState
    @Environment(SoundEngine.self) private var soundEngine
    @Environment(AchievementManager.self) private var achievementManager
    @Environment(WeatherService.self) private var weatherService
    @Environment(DayNightCycle.self) private var dayNightCycle
    @State private var appState = AppState()
    @State private var selectedTab = 0
    @State private var showAddChild = false
    @State private var showSettings = false
    @State private var confettiTrigger = false

    var body: some View {
        ZStack(alignment: .bottom) {
            // Sky background (biome-aware)
            biomeState.sky.ignoresSafeArea()

            // Day/night tint
            DayNightOverlay(cycle: dayNightCycle)

            // Floating decorative ore blocks
            FloatingDecorations()
                .ignoresSafeArea()

            // Weather particles
            WeatherOverlayView(weather: weatherService.currentWeather)
                .ignoresSafeArea()

            // Tab content
            VStack(spacing: 0) {
                // Header bar
                headerBar

                // Content area
                Group {
                    switch selectedTab {
                    case 0:
                        HomeContentView(appState: appState, showAddChild: $showAddChild)
                    case 1:
                        GrowthTabView(appState: appState)
                    case 2:
                        SchoolTabView(appState: appState)
                    case 3:
                        ArtTabView(appState: appState)
                    case 4:
                        MilestonesTabView(appState: appState)
                    default:
                        HomeContentView(appState: appState, showAddChild: $showAddChild)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)

                // Bottom tab bar spacing
                Spacer().frame(height: 72)
            }

            // Custom bottom tab bar
            customTabBar

            // Achievement toast overlay
            AchievementToastOverlay(manager: achievementManager, soundEngine: soundEngine)

            // Confetti
            ConfettiView(trigger: $confettiTrigger)
                .ignoresSafeArea()

            // Trading villager NPC
            TradingVillager()
        }
        .ignoresSafeArea(.keyboard)
        .task {
            await appState.loadChildren()
            weatherService.start()
            dayNightCycle.start()
        }
        .sheet(isPresented: $showAddChild) {
            AddChildView { child in
                appState.children.append(child)
                if appState.selectedChild == nil {
                    appState.selectedChild = child
                }
            }
        }
        .sheet(isPresented: $showSettings) {
            SettingsView(soundEngine: soundEngine, appState: appState)
        }
    }

    // MARK: - Header Bar

    private var headerBar: some View {
        VStack(spacing: 0) {
            HStack(spacing: 12) {
                // Pickaxe icon + title
                IconBlock(systemName: "hammer.fill", color: MC.grassGreen, size: 32)

                VStack(alignment: .leading, spacing: 2) {
                    Text("KIDDICRAFT")
                        .font(.pixelDisplay(12))
                        .foregroundStyle(MC.textPrimary)
                        .tracking(MCType.titleLargeTracking)

                    if let user = authService.currentUser {
                        Text(user.name.uppercased())
                            .font(.pixelBody(14))
                            .foregroundStyle(MC.textMuted)
                    }
                }

                Spacer()

                // Weather badge
                WeatherBadge(weather: weatherService.currentWeather, temperature: weatherService.temperature)

                // Settings gear — 3D block style
                Button { showSettings = true } label: {
                    IconBlock(systemName: "gearshape.fill", color: MC.stoneGray, size: 32)
                }

                // Logout — 3D block style (redstone)
                Button {
                    authService.logout()
                } label: {
                    IconBlock(systemName: "rectangle.portrait.and.arrow.right", color: MC.redstone, size: 32)
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            .background(biomeState.headerBg)
            // 3D inset highlights
            .overlay(alignment: .top) {
                Rectangle()
                    .fill(Color.white.opacity(0.1))
                    .frame(height: 2)
            }
            .overlay(alignment: .bottom) {
                Rectangle()
                    .fill(Color.black.opacity(0.3))
                    .frame(height: 2)
            }

            // XP bar
            XPBar(totalXP: calculateTotalXP())

            // Bottom border (biome-aware)
            Rectangle()
                .fill(biomeState.headerBorder)
                .frame(height: 4)
        }
    }

    private func calculateTotalXP() -> Int {
        XPBar.calculateXP(
            childCount: appState.children.count,
            growthCount: appState.growthCount,
            schoolCount: appState.schoolCount,
            artCount: appState.artCount,
            milestoneCount: appState.milestoneCount
        )
    }

    // MARK: - Custom Bottom Tab Bar

    private var customTabBar: some View {
        VStack(spacing: 0) {
            // Top border (biome-aware)
            Rectangle()
                .fill(biomeState.navBorder)
                .frame(height: 4)

            HStack(spacing: 0) {
                tabItem(index: 0, icon: "house.fill", label: "HOME", color: MC.tabHome)
                tabItem(index: 1, icon: "chart.line.uptrend.xyaxis", label: "GROWTH", color: MC.tabGrowth)
                tabItem(index: 2, icon: "graduationcap.fill", label: "SCHOOL", color: MC.tabSchool)
                tabItem(index: 3, icon: "paintpalette.fill", label: "ART", color: MC.tabArt)
                tabItem(index: 4, icon: "star.fill", label: "STARS", color: MC.tabStars)
            }
            .padding(.horizontal, 6)
            .padding(.top, 6)
            .padding(.bottom, 8)
            .background(biomeState.navBg)
        }
        .background(biomeState.navBg)
    }

    private func tabItem(index: Int, icon: String, label: String, color: Color) -> some View {
        let isActive = selectedTab == index

        return Button {
            withAnimation(.easeInOut(duration: 0.1)) {
                selectedTab = index
                soundEngine.play(.tabClick)
            }
        } label: {
            VStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.system(size: 20, weight: .bold))
                    .foregroundStyle(isActive ? MC.textPrimary : MC.textMuted)

                Text(label)
                    .font(.pixelDisplay(7))
                    .foregroundStyle(isActive ? MC.textPrimary : MC.textMuted)
                    .tracking(0.5)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .background(
                isActive ? color : Color.clear
            )
            .overlay(
                Group {
                    if isActive {
                        Rectangle()
                            .strokeBorder(biomeState.navBorder, lineWidth: 2)
                    }
                }
            )
            .overlay(alignment: .top) {
                if isActive {
                    Rectangle()
                        .fill(Color.white.opacity(0.2))
                        .frame(height: 2)
                        .padding(.horizontal, 2)
                        .padding(.top, 2)
                }
            }
            .overlay(alignment: .bottom) {
                if isActive {
                    Rectangle()
                        .fill(Color.black.opacity(0.25))
                        .frame(height: 2)
                        .padding(.horizontal, 2)
                        .padding(.bottom, 2)
                }
            }
            .offset(y: isActive ? -4 : 0)
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Home Content

struct HomeContentView: View {
    var appState: AppState
    @Binding var showAddChild: Bool
    @State private var reminders: [Reminder] = []
    @State private var growthRecords: [GrowthRecord] = []
    @State private var schoolRecords: [SchoolRecord] = []
    @State private var artRecords: [ArtRecord] = []
    @State private var milestones: [Milestone] = []
    @State private var isLoading = false
    @State private var showAddReminder = false
    @State private var showEditChild = false

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(spacing: 20) {
                // Child selector
                ChildPickerView(
                    children: appState.children,
                    selectedChild: Binding(
                        get: { appState.selectedChild },
                        set: { appState.selectedChild = $0 }
                    ),
                    onAddChild: { showAddChild = true }
                )
                .padding(.top, 12)

                if let child = appState.selectedChild {
                    // Selected child card (tap to edit)
                    Button { showEditChild = true } label: {
                        childInfoCard(child)
                    }
                    .buttonStyle(.plain)

                    // Reminders section
                    remindersSection

                    // Quick stats grid
                    quickStatsGrid

                    // Timeline
                    timelineSection

                } else if appState.isLoadingChildren {
                    ProgressView()
                        .tint(MC.textPrimary)
                        .frame(maxWidth: .infinity)
                        .padding(.top, 60)
                } else {
                    EmptyStateView(
                        icon: "👶",
                        title: "NO CHILDREN YET",
                        subtitle: "ADD YOUR FIRST CHILD TO START TRACKING"
                    )

                    PixelButton(title: "ADD FIRST CHILD", color: MC.diamondCyan) {
                        showAddChild = true
                    }
                    .padding(.horizontal, 16)
                }

                Spacer().frame(height: 20)
            }
        }
        .onChange(of: appState.selectedChild?.id) { loadData() }
        .onAppear { loadData() }
        .sheet(isPresented: $showAddReminder) {
            if let child = appState.selectedChild {
                AddReminderView(childId: child.id) { reminder in
                    reminders.append(reminder)
                }
            }
        }
        .sheet(isPresented: $showEditChild) {
            if let child = appState.selectedChild {
                AddChildView(existingChild: child) { updated in
                    if let idx = appState.children.firstIndex(where: { $0.id == updated.id }) {
                        appState.children[idx] = updated
                    }
                    appState.selectedChild = updated
                }
            }
        }
    }

    // MARK: - Child Info Card (matches web: watermark avatar, large name, age badge)

    private func childInfoCard(_ child: Child) -> some View {
        ZStack(alignment: .topTrailing) {
            // Watermark avatar at top-right (matches web: absolute -right-4 -top-4 opacity-20)
            AvatarView(avatar: child.avatar, name: child.name, size: 96)
                .opacity(0.2)
                .offset(x: 16, y: -16)

            // Content
            VStack(alignment: .leading, spacing: 0) {
                // Name — text-3xl bold uppercase
                Text(child.name.uppercased())
                    .font(.pixelDisplay(18))
                    .foregroundStyle(MC.textPrimary)
                    .tracking(2)

                // Nickname
                if let nickname = child.nickname, !nickname.isEmpty {
                    Text("\"\(nickname)\"")
                        .font(.pixelBody(18))
                        .foregroundStyle(MC.textMuted)
                        .padding(.top, 2)
                }

                // Birthday + age badge row
                HStack(spacing: 12) {
                    if let birthDate = child.birthDate {
                        HStack(spacing: 6) {
                            Image(systemName: "birthday.cake.fill")
                                .font(.system(size: 16, weight: .bold))
                                .foregroundStyle(MC.gold)
                            Text(birthDate.displayDate.uppercased())
                                .font(.pixelBody(16))
                                .foregroundStyle(MC.textPrimary)
                        }
                    }

                    if let birthDate = child.birthDate, let age = birthDate.toAge {
                        Text("\(age) OLD")
                            .font(.pixelDisplay(9))
                            .foregroundStyle(MC.textPrimary)
                            .tracking(0.5)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .block3D(
                                variant: .grass,
                                borderWidth: 3,
                                shadowHeight: 3
                            )
                    }
                }
                .padding(.top, 10)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(20)
        .clipped()
        .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
        .padding(.horizontal, 20)
    }

    // MARK: - Reminders (matches web: bell icon + count badge + "+" add button)

    private var remindersSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: "bell.fill")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(MC.textPrimary)

                Text("REMINDERS")
                    .font(.pixelDisplay(14))
                    .foregroundStyle(MC.textPrimary)
                    .tracking(MCType.sectionTitleTracking)

                // Count badge (redstone bg, matching web)
                if !reminders.isEmpty {
                    Text("\(reminders.filter { !$0.completed }.count)")
                        .font(.pixelDisplay(8))
                        .foregroundStyle(MC.textPrimary)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(MC.redstone)
                        .overlay(
                            Rectangle()
                                .strokeBorder(MC.darkBrown, lineWidth: 2)
                        )
                }

                Spacer()

                // "+" add button (stone, matching web CartoonButton)
                Button { showAddReminder = true } label: {
                    Image(systemName: "plus")
                        .font(.system(size: 14, weight: .bold))
                        .foregroundStyle(MC.textPrimary)
                        .frame(width: 32, height: 32)
                        .block3D(variant: .stone, borderWidth: 3, shadowHeight: 3)
                }
            }
            .padding(.horizontal, 20)

            if reminders.isEmpty && !isLoading {
                Text("NO UPCOMING REMINDERS")
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                    .textCase(.uppercase)
                    .frame(maxWidth: .infinity)
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
                    .padding(.horizontal, 20)
            } else {
                ForEach(reminders) { reminder in
                    ReminderCard(reminder: reminder) {
                        await toggleReminder(reminder)
                    } onDelete: {
                        await deleteReminder(reminder)
                    }
                    .padding(.horizontal, 20)
                }
            }
        }
    }

    // MARK: - Quick Stats Grid (matches web: 2x2 grid, color variants, no header)

    private var quickStatsGrid: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
            QuickStatCard(
                icon: "chart.line.uptrend.xyaxis",
                count: growthRecords.count,
                label: "GROWTH",
                variant: .diamond
            )
            QuickStatCard(
                icon: "graduationcap.fill",
                count: schoolRecords.count,
                label: "SCHOOL",
                variant: .gold
            )
            QuickStatCard(
                icon: "paintpalette.fill",
                count: artRecords.count,
                label: "ART",
                variant: .grass
            )
            QuickStatCard(
                icon: "star.fill",
                count: milestones.count,
                label: "STARS",
                variant: .redstone
            )
        }
        .padding(.horizontal, 20)
    }

    // MARK: - Timeline (matches web: colored CartoonCards per type)

    private var timelineSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("TIMELINE")
                .font(.pixelDisplay(14))
                .foregroundStyle(MC.textPrimary)
                .tracking(MCType.sectionTitleTracking)
                .textCase(.uppercase)
                .padding(.horizontal, 20)

            let items = buildTimeline()
            if items.isEmpty {
                Text("NO ACTIVITY YET")
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                    .textCase(.uppercase)
                    .frame(maxWidth: .infinity)
                    .padding(16)
                    .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 6)
                    .padding(.horizontal, 20)
            } else {
                ForEach(items.prefix(5), id: \.id) { item in
                    HStack(spacing: 12) {
                        // Icon in dark block (matches web: border-4 border-darkBrown bg-dark)
                        Image(systemName: item.icon)
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 36, height: 36)
                            .background(Color(hex: 0x5A4832))
                            .overlay(
                                Rectangle()
                                    .strokeBorder(MC.darkBrown, lineWidth: 3)
                            )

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

                        Image(systemName: "chevron.right")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundStyle(MC.textMuted)
                    }
                    .padding(16)
                    .block3D(variant: item.variant, borderWidth: 4, shadowHeight: 5)
                    .padding(.horizontal, 20)
                }
            }
        }
    }

    // MARK: - Data Loading

    private func loadData() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        Task {
            // Fetch independently so one failure doesn't kill all data
            let rem = try? await APIService.shared.getReminders(childId: childId)
            let gro = try? await APIService.shared.getGrowthRecords(childId: childId)
            let sch = try? await APIService.shared.getSchoolRecords(childId: childId)
            let art = try? await APIService.shared.getArtRecords(childId: childId)
            let mil = try? await APIService.shared.getMilestones(childId: childId)

            await MainActor.run {
                if let rem { reminders = rem }
                if let gro { growthRecords = gro; appState.growthCount = gro.count }
                if let sch { schoolRecords = sch; appState.schoolCount = sch.count }
                if let art { artRecords = art; appState.artCount = art.count }
                if let mil { milestones = mil; appState.milestoneCount = mil.count }
                isLoading = false
            }
        }
    }

    private func toggleReminder(_ reminder: Reminder) async {
        let req = ReminderRequest(
            title: reminder.title,
            description: reminder.description,
            dueDate: reminder.dueDate,
            category: reminder.category,
            completed: !reminder.completed
        )
        do {
            let updated = try await APIService.shared.updateReminder(id: reminder.id, req)
            await MainActor.run {
                if let idx = reminders.firstIndex(where: { $0.id == reminder.id }) {
                    reminders[idx] = updated
                }
            }
        } catch {}
    }

    private func deleteReminder(_ reminder: Reminder) async {
        do {
            try await APIService.shared.deleteReminder(id: reminder.id)
            await MainActor.run {
                reminders.removeAll { $0.id == reminder.id }
            }
        } catch {}
    }

    // Timeline items
    struct TimelineItem: Identifiable {
        let id: String
        let title: String
        let date: String
        let icon: String
        let variant: BlockColorVariant
        let sortDate: Date
    }

    private func buildTimeline() -> [TimelineItem] {
        var items: [TimelineItem] = []
        let df = DateFormatter.yyyyMMdd

        for r in growthRecords {
            items.append(TimelineItem(
                id: "g-\(r.id)", title: "Height/Weight recorded",
                date: r.date.displayDate, icon: "chart.line.uptrend.xyaxis",
                variant: .diamond, sortDate: df.date(from: r.date) ?? Date.distantPast
            ))
        }
        for r in schoolRecords {
            items.append(TimelineItem(
                id: "s-\(r.id)", title: r.title,
                date: r.date.displayDate, icon: "graduationcap.fill",
                variant: .gold, sortDate: df.date(from: r.date) ?? Date.distantPast
            ))
        }
        for r in artRecords {
            items.append(TimelineItem(
                id: "a-\(r.id)", title: r.title,
                date: r.date.displayDate, icon: "paintpalette.fill",
                variant: .grass, sortDate: df.date(from: r.date) ?? Date.distantPast
            ))
        }
        for m in milestones {
            items.append(TimelineItem(
                id: "m-\(m.id)", title: m.title,
                date: m.date.displayDate, icon: "star.fill",
                variant: .redstone, sortDate: df.date(from: m.date) ?? Date.distantPast
            ))
        }

        return items.sorted { $0.sortDate > $1.sortDate }
    }
}

// MARK: - Reminder Card (matches web: overdue=redstone, upcoming=gold, check+delete buttons)

struct ReminderCard: View {
    let reminder: Reminder
    var onToggle: () async -> Void
    var onDelete: () async -> Void

    private var isOverdue: Bool {
        guard let due = reminder.dueDate else { return false }
        let df = DateFormatter.yyyyMMdd
        guard let date = df.date(from: due) else { return false }
        return date < Calendar.current.startOfDay(for: Date()) && !reminder.completed
    }

    var body: some View {
        HStack(spacing: 8) {
            // Category emoji
            Text(categoryIcon)
                .font(.system(size: 18))

            VStack(alignment: .leading, spacing: 2) {
                HStack(spacing: 4) {
                    if isOverdue {
                        Image(systemName: "exclamationmark.triangle.fill")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundStyle(MC.gold)
                    }
                    Text(reminder.title.uppercased())
                        .font(.pixelDisplay(9))
                        .foregroundStyle(MC.textPrimary)
                        .tracking(0.5)
                        .lineLimit(1)
                }

                if let due = reminder.dueDate {
                    Text(isOverdue ? "OVERDUE: \(due.displayDate)" : due.displayDate)
                        .font(.pixelBody(12))
                        .foregroundStyle(MC.textMuted)
                }
            }

            Spacer()

            // Check button (grass)
            Button {
                Task { await onToggle() }
            } label: {
                Image(systemName: "checkmark")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundStyle(MC.textPrimary)
                    .frame(width: 28, height: 28)
                    .block3D(variant: .grass, borderWidth: 3, shadowHeight: 2)
            }

            // Delete button (redstone)
            SmallBlockButton(systemImage: "trash", color: MC.redstone) {
                Task { await onDelete() }
            }
        }
        .padding(16)
        .block3D(
            variant: isOverdue ? .redstone : .gold,
            borderWidth: 4,
            shadowHeight: 5
        )
    }

    private var categoryIcon: String {
        switch reminder.category {
        case "vaccination": return "💉"
        case "school_event": return "🏫"
        case "birthday": return "🎂"
        case "doctor": return "🩺"
        default: return "📌"
        }
    }
}

// MARK: - Quick Stat Card (matches web: centered icon + large number + label, colored variant)

struct QuickStatCard: View {
    let icon: String
    let count: Int
    let label: String
    let variant: BlockColorVariant

    var body: some View {
        VStack(spacing: 8) {
            // Icon
            Image(systemName: icon)
                .font(.system(size: 20, weight: .bold))
                .foregroundStyle(MC.textPrimary)

            // Large number
            Text("\(count)")
                .font(.pixelDisplay(22))
                .foregroundStyle(MC.textPrimary)

            // Label
            Text(label)
                .font(.pixelDisplay(8))
                .foregroundStyle(Color(hex: 0xC8B898))
                .tracking(0.5)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 24)
        .block3D(variant: variant, borderWidth: 4, shadowHeight: 6)
    }
}
