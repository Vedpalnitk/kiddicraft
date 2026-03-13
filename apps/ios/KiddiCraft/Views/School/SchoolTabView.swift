import SwiftUI

struct SchoolTabView: View {
    var appState: AppState
    @State private var records: [SchoolRecord] = []
    @State private var isLoading = false
    @State private var showAdd = false
    @State private var searchText = ""
    @State private var selectedFolder: String? = nil
    @State private var editingRecord: SchoolRecord?
    @State private var sortMode: SortMode = .newest

    private var folders: [String] {
        let all = records.compactMap { $0.folder }.filter { !$0.isEmpty }
        return Array(Set(all)).sorted()
    }

    private var filteredRecords: [SchoolRecord] {
        var result = records
        if let folder = selectedFolder {
            result = result.filter { $0.folder == folder }
        }
        if !searchText.isEmpty {
            result = result.filter { r in
                r.title.localizedCaseInsensitiveContains(searchText) ||
                r.subject?.localizedCaseInsensitiveContains(searchText) == true
            }
        }
        switch sortMode {
        case .newest: result.sort { $0.date > $1.date }
        case .oldest: result.sort { $0.date < $1.date }
        case .alpha: result.sort { $0.title < $1.title }
        }
        return result
    }

    var body: some View {
        VStack(spacing: 0) {
            if appState.selectedChild == nil {
                Spacer()
                EmptyStateView(icon: "👶", title: "NO CHILD SELECTED", subtitle: "ADD A CHILD FROM THE HOME TAB FIRST")
                Spacer()
            } else {
                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        // Header
                        SectionHeader(
                            icon: "graduationcap.fill",
                            title: "SCHOOL",
                            iconColor: MC.gold,
                            onAdd: { showAdd = true }
                        )
                        .padding(.horizontal, 20)
                        .padding(.top, 10)

                        // Folder tabs
                        if !folders.isEmpty {
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    folderButton(label: "ALL", isActive: selectedFolder == nil) {
                                        selectedFolder = nil
                                    }
                                    ForEach(folders, id: \.self) { folder in
                                        folderButton(label: folder.uppercased(), isActive: selectedFolder == folder) {
                                            selectedFolder = folder
                                        }
                                    }
                                }
                                .padding(.horizontal, 20)
                            }
                        }

                        // Search + sort
                        HStack(spacing: 10) {
                            BlockSearchBar(text: $searchText)
                            SortButton(mode: $sortMode)
                        }
                        .padding(.horizontal, 20)

                        // Records
                        if isLoading {
                            ProgressView().tint(MC.textPrimary).padding(.top, 40)
                        } else if filteredRecords.isEmpty {
                            EmptyStateView(
                                icon: "📚",
                                title: "NO SCHOOL RECORDS",
                                subtitle: "TRACK GRADES AND ASSIGNMENTS"
                            )
                        } else {
                            ForEach(filteredRecords) { record in
                                SchoolRecordCard(record: record, onEdit: {
                                    editingRecord = record
                                }) {
                                    deleteRecord(record)
                                }
                                .padding(.horizontal, 20)
                            }
                        }

                        Spacer().frame(height: 24)
                    }
                }
            }
        }
        .background(MC.skyBlue)
        .onChange(of: appState.selectedChild?.id) { loadRecords() }
        .onAppear { loadRecords() }
        .sheet(isPresented: $showAdd) {
            AddSchoolView { record in
                records.insert(record, at: 0)
            }
            .environment(appState)
        }
        .sheet(item: $editingRecord) { record in
            AddSchoolView(existingRecord: record) { updated in
                if let idx = records.firstIndex(where: { $0.id == updated.id }) {
                    records[idx] = updated
                }
            }
            .environment(appState)
        }
    }

    private func folderButton(label: String, isActive: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label)
                .font(.pixelDisplay(8))
                .foregroundStyle(MC.textPrimary)
                .tracking(0.5)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(isActive ? MC.grassGreen : MC.dirtBrown)
                .overlay(
                    Rectangle()
                        .strokeBorder(MC.darkBrown, lineWidth: 3)
                )
        }
        .buttonStyle(.plain)
    }

    private func loadRecords() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        Task {
            do {
                let loaded = try await APIService.shared.getSchoolRecords(childId: childId)
                await MainActor.run { records = loaded; isLoading = false }
            } catch {
                await MainActor.run { isLoading = false }
            }
        }
    }

    private func deleteRecord(_ record: SchoolRecord) {
        Task {
            do {
                try await APIService.shared.deleteSchoolRecord(id: record.id)
                await MainActor.run { records.removeAll { $0.id == record.id } }
            } catch {}
        }
    }
}

// MARK: - School Record Card

struct SchoolRecordCard: View {
    let record: SchoolRecord
    var onEdit: (() -> Void)?
    let onDelete: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(record.title.uppercased())
                    .font(.pixelDisplay(10))
                    .foregroundStyle(MC.textPrimary)
                    .tracking(0.5)
                    .lineLimit(1)

                Spacer()

                if let onEdit {
                    SmallBlockButton(systemImage: "pencil", color: MC.gold) {
                        onEdit()
                    }
                }

                SmallBlockButton(systemImage: "trash", color: MC.redstone) {
                    onDelete()
                }
            }

            HStack(spacing: 12) {
                Text(record.date.displayDate.uppercased())
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)

                if let subject = record.subject, !subject.isEmpty {
                    Text(subject.uppercased())
                        .font(.pixelDisplay(7))
                        .foregroundStyle(MC.gold)
                        .tracking(0.5)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(MC.gold.opacity(0.2))
                        .overlay(
                            Rectangle()
                                .strokeBorder(MC.gold.opacity(0.4), lineWidth: 2)
                        )
                }

                if let grade = record.grade, !grade.isEmpty {
                    Text(grade.uppercased())
                        .font(.pixelDisplay(8))
                        .foregroundStyle(MC.grassGreen)
                        .tracking(0.5)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .background(MC.grassGreen.opacity(0.2))
                        .overlay(
                            Rectangle()
                                .strokeBorder(MC.grassGreen.opacity(0.4), lineWidth: 2)
                        )
                }
            }

            if let notes = record.teacherNotes, !notes.isEmpty {
                Text(notes.uppercased())
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                    .lineLimit(2)
            }

            if let folder = record.folder, !folder.isEmpty {
                HStack(spacing: 4) {
                    Image(systemName: "folder.fill")
                        .font(.system(size: 10, weight: .bold))
                    Text(folder.uppercased())
                        .font(.pixelDisplay(7))
                        .tracking(0.5)
                }
                .foregroundStyle(MC.textMuted)
            }
        }
        .padding(16)
        .block3D(
            bg: MC.gold.opacity(0.75),
            border: MC.darkBrown,
            borderWidth: 4,
            shadowHeight: 5
        )
    }
}
