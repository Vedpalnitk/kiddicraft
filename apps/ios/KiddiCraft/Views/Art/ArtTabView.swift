import SwiftUI

struct ArtTabView: View {
    var appState: AppState
    @State private var records: [ArtRecord] = []
    @State private var isLoading = false
    @State private var showAdd = false
    @State private var searchText = ""
    @State private var selectedFolder: String? = nil
    @State private var editingRecord: ArtRecord?
    @State private var sortMode: SortMode = .newest

    private var folders: [String] {
        let all = records.compactMap { $0.folder }.filter { !$0.isEmpty }
        return Array(Set(all)).sorted()
    }

    private var filteredRecords: [ArtRecord] {
        var result = records
        if let folder = selectedFolder {
            result = result.filter { $0.folder == folder }
        }
        if !searchText.isEmpty {
            result = result.filter { r in
                r.title.localizedCaseInsensitiveContains(searchText) ||
                r.category?.localizedCaseInsensitiveContains(searchText) == true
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
                            icon: "paintpalette.fill",
                            title: "ART",
                            iconColor: MC.grassGreen,
                            onAdd: { showAdd = true }
                        )
                        .padding(.horizontal, 20)
                        .padding(.top, 10)

                        // Folder tabs
                        if !folders.isEmpty {
                            ScrollView(.horizontal, showsIndicators: false) {
                                HStack(spacing: 8) {
                                    artFolderButton(label: "ALL", isActive: selectedFolder == nil) {
                                        selectedFolder = nil
                                    }
                                    ForEach(folders, id: \.self) { folder in
                                        artFolderButton(label: folder.uppercased(), isActive: selectedFolder == folder) {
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

                        // 2-column grid of art cards
                        if isLoading {
                            ProgressView().tint(MC.textPrimary).padding(.top, 40)
                        } else if filteredRecords.isEmpty {
                            EmptyStateView(
                                icon: "🎨",
                                title: "NO ART RECORDS",
                                subtitle: "SAVE YOUR CHILD'S MASTERPIECES"
                            )
                        } else {
                            LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 14) {
                                ForEach(filteredRecords) { record in
                                    ArtGridCard(record: record, onEdit: {
                                        editingRecord = record
                                    }) {
                                        deleteRecord(record)
                                    }
                                }
                            }
                            .padding(.horizontal, 20)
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
            AddArtView { record in
                records.insert(record, at: 0)
            }
            .environment(appState)
        }
        .sheet(item: $editingRecord) { record in
            AddArtView(existingRecord: record) { updated in
                if let idx = records.firstIndex(where: { $0.id == updated.id }) {
                    records[idx] = updated
                }
            }
            .environment(appState)
        }
    }

    private func artFolderButton(label: String, isActive: Bool, action: @escaping () -> Void) -> some View {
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
                let loaded = try await APIService.shared.getArtRecords(childId: childId)
                await MainActor.run { records = loaded; isLoading = false }
            } catch {
                await MainActor.run { isLoading = false }
            }
        }
    }

    private func deleteRecord(_ record: ArtRecord) {
        Task {
            do {
                try await APIService.shared.deleteArtRecord(id: record.id)
                await MainActor.run { records.removeAll { $0.id == record.id } }
            } catch {}
        }
    }
}

// MARK: - Art Grid Card (2-column)

struct ArtGridCard: View {
    let record: ArtRecord
    var onEdit: (() -> Void)?
    let onDelete: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // Image placeholder or actual image
            if let imageUrl = record.imageUrl, !imageUrl.isEmpty, let url = URL(string: imageUrl) {
                AsyncImage(url: url) { image in
                    image
                        .resizable()
                        .scaledToFill()
                        .frame(height: 120)
                        .clipped()
                } placeholder: {
                    artPlaceholder
                }
            } else {
                artPlaceholder
            }

            // Info
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text(record.title.uppercased())
                        .font(.pixelDisplay(8))
                        .foregroundStyle(MC.textPrimary)
                        .tracking(0.5)
                        .lineLimit(1)

                    Spacer()

                    if let onEdit {
                        SmallBlockButton(systemImage: "pencil", color: MC.grassGreen) {
                            onEdit()
                        }
                    }
                }

                Text(record.date.displayDate.uppercased())
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)

                if let category = record.category, !category.isEmpty {
                    Text(category.uppercased())
                        .font(.pixelDisplay(6))
                        .foregroundStyle(MC.grassGreen)
                        .tracking(0.5)
                }
            }
            .padding(10)
        }
        .block3D(
            bg: MC.grassGreen.opacity(0.75),
            border: MC.darkBrown,
            borderWidth: 3,
            shadowHeight: 4
        )
    }

    private var artPlaceholder: some View {
        Rectangle()
            .fill(MC.inputBg)
            .frame(height: 120)
            .overlay {
                Text("🖼️")
                    .font(.system(size: 32))
            }
    }
}
