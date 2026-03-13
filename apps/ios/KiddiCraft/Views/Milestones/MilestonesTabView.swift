import SwiftUI

struct MilestonesTabView: View {
    var appState: AppState
    @State private var milestones: [Milestone] = []
    @State private var journalEntries: [JournalEntry] = []
    @State private var isLoading = false
    @State private var selectedSection = 0  // 0 = Stars, 1 = Journal, 2 = Checklist
    @State private var showAddMilestone = false
    @State private var showAddJournal = false
    @State private var searchText = ""
    @State private var selectedCategory: String? = nil
    @State private var selectedFolder: String? = nil

    private let milestoneCategories = ["First Time", "Achievement", "Memory", "New Skill"]

    private var categoryCountMap: [String: Int] {
        var map: [String: Int] = [:]
        for cat in milestoneCategories {
            map[cat] = milestones.filter { $0.category?.lowercased() == cat.lowercased() }.count
        }
        return map
    }

    private var filteredMilestones: [Milestone] {
        var result = milestones
        if let cat = selectedCategory {
            result = result.filter { $0.category?.lowercased() == cat.lowercased() }
        }
        if let folder = selectedFolder {
            result = result.filter { $0.folder == folder }
        }
        if !searchText.isEmpty {
            result = result.filter { m in
                m.title.localizedCaseInsensitiveContains(searchText) ||
                m.description?.localizedCaseInsensitiveContains(searchText) == true
            }
        }
        return result
    }

    private var filteredJournal: [JournalEntry] {
        if searchText.isEmpty { return journalEntries }
        return journalEntries.filter { e in
            e.title.localizedCaseInsensitiveContains(searchText) ||
            e.content?.localizedCaseInsensitiveContains(searchText) == true
        }
    }

    private var milestoneFolders: [String] {
        let all = milestones.compactMap { $0.folder }.filter { !$0.isEmpty }
        return Array(Set(all)).sorted()
    }

    var body: some View {
        VStack(spacing: 0) {
            if appState.selectedChild == nil {
                Spacer()
                EmptyStateView(icon: "👶", title: "NO CHILD SELECTED", subtitle: "ADD A CHILD FROM THE HOME TAB FIRST")
                Spacer()
            } else {
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 14) {
                        // Stars/Journal/Checklist toggle
                        HStack(spacing: 0) {
                            BlockToggleButton(
                                title: "STARS",
                                isActive: selectedSection == 0,
                                activeColor: MC.redstone
                            ) {
                                withAnimation(.easeInOut(duration: 0.15)) { selectedSection = 0 }
                            }
                            BlockToggleButton(
                                title: "JOURNAL",
                                isActive: selectedSection == 1,
                                activeColor: MC.redstone
                            ) {
                                withAnimation(.easeInOut(duration: 0.15)) { selectedSection = 1 }
                            }
                            BlockToggleButton(
                                title: "CHECKLIST",
                                isActive: selectedSection == 2,
                                activeColor: MC.redstone
                            ) {
                                withAnimation(.easeInOut(duration: 0.15)) { selectedSection = 2 }
                            }
                        }
                        .padding(.horizontal, 16)
                        .padding(.top, 8)

                        // Header
                        SectionHeader(
                            icon: selectedSection == 0 ? "star.fill" : "book.fill",
                            title: selectedSection == 0 ? "STARS" : "JOURNAL",
                            iconColor: MC.redstone,
                            onAdd: {
                                if selectedSection == 0 {
                                    showAddMilestone = true
                                } else {
                                    showAddJournal = true
                                }
                            }
                        )
                        .padding(.horizontal, 16)

                        if selectedSection == 0 {
                            milestonesContent
                        } else if selectedSection == 1 {
                            journalContent
                        } else {
                            if let child = appState.selectedChild {
                                MilestoneChecklistView(childId: child.id, childBirthDate: child.birthDate)
                            }
                        }

                        Spacer().frame(height: 20)
                    }
                }
            }
        }
        .background(MC.skyBlue)
        .onChange(of: appState.selectedChild?.id) { loadData() }
        .onAppear { loadData() }
        .sheet(isPresented: $showAddMilestone) {
            AddMilestoneView { milestone in
                milestones.insert(milestone, at: 0)
            }
            .environment(appState)
        }
        .sheet(isPresented: $showAddJournal) {
            AddJournalView { entry in
                journalEntries.insert(entry, at: 0)
            }
            .environment(appState)
        }
    }

    // MARK: - Milestones Content

    @ViewBuilder
    private var milestonesContent: some View {
        // Category chips
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 10) {
                categoryChip(label: "ALL", count: milestones.count, isActive: selectedCategory == nil) {
                    selectedCategory = nil
                }
                ForEach(milestoneCategories, id: \.self) { cat in
                    categoryChip(
                        label: cat.uppercased(),
                        count: categoryCountMap[cat] ?? 0,
                        isActive: selectedCategory == cat
                    ) {
                        selectedCategory = selectedCategory == cat ? nil : cat
                    }
                }
            }
            .padding(.horizontal, 20)
        }

        // Folder tabs
        if !milestoneFolders.isEmpty {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 10) {
                    milestoneFolderBtn(label: "ALL", isActive: selectedFolder == nil) {
                        selectedFolder = nil
                    }
                    ForEach(milestoneFolders, id: \.self) { folder in
                        milestoneFolderBtn(label: folder.uppercased(), isActive: selectedFolder == folder) {
                            selectedFolder = folder
                        }
                    }
                }
                .padding(.horizontal, 20)
            }
        }

        // Search
        BlockSearchBar(text: $searchText)
            .padding(.horizontal, 20)

        // Milestone cards
        if isLoading {
            ProgressView().tint(MC.textPrimary).padding(.top, 40)
        } else if filteredMilestones.isEmpty {
            EmptyStateView(
                icon: "⭐",
                title: "NO MILESTONES YET",
                subtitle: "RECORD YOUR CHILD'S ACHIEVEMENTS"
            )
        } else {
            ForEach(Array(filteredMilestones.enumerated()), id: \.element.id) { index, milestone in
                MilestoneCard(
                    milestone: milestone,
                    accentColor: index % 2 == 0 ? MC.grassGreen : MC.gold
                ) {
                    deleteMilestone(milestone)
                }
                .padding(.horizontal, 20)
            }
        }
    }

    // MARK: - Journal Content

    @ViewBuilder
    private var journalContent: some View {
        BlockSearchBar(text: $searchText)
            .padding(.horizontal, 20)

        JournalSection(
            entries: filteredJournal,
            isLoading: isLoading,
            onDelete: deleteJournalEntry
        )
    }

    // MARK: - Helpers

    private func categoryChip(label: String, count: Int, isActive: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Text(label)
                    .font(.pixelDisplay(8))
                    .tracking(0.5)

                Text("\(count)")
                    .font(.pixelDisplay(7))
                    .padding(.horizontal, 7)
                    .padding(.vertical, 3)
                    .background(Color.white.opacity(0.2))
            }
            .foregroundStyle(MC.textPrimary)
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(isActive ? MC.redstone : MC.dirtBrown)
            .overlay(
                Rectangle()
                    .strokeBorder(MC.darkBrown, lineWidth: 3)
            )
        }
        .buttonStyle(.plain)
    }

    private func milestoneFolderBtn(label: String, isActive: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label)
                .font(.pixelDisplay(8))
                .foregroundStyle(MC.textPrimary)
                .tracking(0.5)
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
                .background(isActive ? MC.grassGreen : MC.dirtBrown)
                .overlay(
                    Rectangle()
                        .strokeBorder(MC.darkBrown, lineWidth: 3)
                )
        }
        .buttonStyle(.plain)
    }

    // MARK: - Data

    private func loadData() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        Task {
            async let ms = APIService.shared.getMilestones(childId: childId)
            async let js = APIService.shared.getJournalEntries(childId: childId)
            do {
                let (loadedMilestones, loadedJournal) = try await (ms, js)
                await MainActor.run {
                    milestones = loadedMilestones
                    journalEntries = loadedJournal
                    isLoading = false
                }
            } catch {
                await MainActor.run { isLoading = false }
            }
        }
    }

    private func deleteMilestone(_ milestone: Milestone) {
        Task {
            do {
                try await APIService.shared.deleteMilestone(id: milestone.id)
                await MainActor.run { milestones.removeAll { $0.id == milestone.id } }
            } catch {}
        }
    }

    private func deleteJournalEntry(_ entry: JournalEntry) {
        Task {
            do {
                try await APIService.shared.deleteJournalEntry(id: entry.id)
                await MainActor.run { journalEntries.removeAll { $0.id == entry.id } }
            } catch {}
        }
    }
}

// MARK: - Milestone Card

struct MilestoneCard: View {
    let milestone: Milestone
    var accentColor: Color = MC.grassGreen
    let onDelete: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            // Category label
            if let category = milestone.category, !category.isEmpty {
                Text(category.uppercased())
                    .font(.pixelDisplay(7))
                    .foregroundStyle(accentColor)
                    .tracking(0.5)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 4)
                    .background(accentColor.opacity(0.2))
                    .overlay(
                        Rectangle()
                            .strokeBorder(accentColor.opacity(0.4), lineWidth: 2)
                    )
            }

            HStack(spacing: 12) {
                Text(milestone.icon ?? "⭐")
                    .font(.system(size: 32))

                VStack(alignment: .leading, spacing: 4) {
                    Text(milestone.title.uppercased())
                        .font(.pixelDisplay(10))
                        .foregroundStyle(MC.textPrimary)
                        .tracking(0.5)
                        .lineLimit(2)

                    Text(milestone.date.displayDate.uppercased())
                        .font(.pixelBody(14))
                        .foregroundStyle(MC.textMuted)
                }

                Spacer()

                SmallBlockButton(systemImage: "trash", color: MC.redstone) {
                    onDelete()
                }
            }

            if let desc = milestone.description, !desc.isEmpty {
                Text(desc.uppercased())
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                    .lineLimit(3)
            }
        }
        .padding(16)
        .block3D(
            bg: accentColor.opacity(0.75),
            border: MC.darkBrown,
            borderWidth: 4,
            shadowHeight: 5
        )
    }
}
