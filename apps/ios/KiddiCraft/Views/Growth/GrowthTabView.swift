import SwiftUI
import Charts

struct GrowthTabView: View {
    var appState: AppState
    @State private var records: [GrowthRecord] = []
    @State private var isLoading = false
    @State private var showAdd = false
    @State private var searchText = ""
    @State private var editingRecord: GrowthRecord?
    @State private var showChart = true
    @State private var sortMode: SortMode = .newest

    private var filteredRecords: [GrowthRecord] {
        var result = records
        if !searchText.isEmpty {
            result = result.filter { r in
                r.notes?.localizedCaseInsensitiveContains(searchText) == true ||
                r.date.displayDate.localizedCaseInsensitiveContains(searchText)
            }
        }
        switch sortMode {
        case .newest:
            result.sort { ($0.date) > ($1.date) }
        case .oldest:
            result.sort { ($0.date) < ($1.date) }
        case .alpha:
            result.sort { ($0.notes ?? "") < ($1.notes ?? "") }
        }
        return result
    }

    // Latest height & weight
    private var latestHeight: Double? {
        records.first(where: { $0.height != nil })?.height
    }
    private var latestWeight: Double? {
        records.first(where: { $0.weight != nil })?.weight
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
                            icon: "chart.line.uptrend.xyaxis",
                            title: "GROWTH",
                            iconColor: MC.diamondCyan,
                            onAdd: { showAdd = true }
                        )
                        .padding(.horizontal, 20)
                        .padding(.top, 10)

                        // Stats row
                        if !records.isEmpty {
                            HStack(spacing: 12) {
                                GrowthStatCard(
                                    label: "LATEST HEIGHT",
                                    value: latestHeight.map { String(format: "%.1f CM", $0) } ?? "--",
                                    color: MC.diamondCyan
                                )
                                GrowthStatCard(
                                    label: "LATEST WEIGHT",
                                    value: latestWeight.map { String(format: "%.1f KG", $0) } ?? "--",
                                    color: MC.grassGreen
                                )
                            }
                            .padding(.horizontal, 20)
                        }

                        // Growth chart (collapsible)
                        if records.count >= 2 {
                            VStack(spacing: 10) {
                                Button {
                                    withAnimation { showChart.toggle() }
                                } label: {
                                    HStack {
                                        Image(systemName: "chart.xyaxis.line")
                                            .font(.system(size: 14, weight: .bold))
                                            .foregroundStyle(MC.textPrimary)
                                        Text("GROWTH CHART")
                                            .font(.pixelDisplay(9))
                                            .foregroundStyle(MC.textPrimary)
                                            .tracking(0.5)
                                        Spacer()
                                        Image(systemName: showChart ? "chevron.up" : "chevron.down")
                                            .font(.system(size: 12, weight: .bold))
                                            .foregroundStyle(MC.textMuted)
                                    }
                                }
                                .buttonStyle(.plain)

                                if showChart {
                                    GrowthChartView(records: records)
                                }
                            }
                            .padding(16)
                            .block3D(variant: .dirt, borderWidth: 4, shadowHeight: 5)
                            .padding(.horizontal, 20)
                        }

                        // Search bar + sort
                        HStack(spacing: 10) {
                            BlockSearchBar(text: $searchText)
                            SortButton(mode: $sortMode)
                        }
                        .padding(.horizontal, 20)

                        // Records list
                        if isLoading {
                            ProgressView().tint(MC.textPrimary).padding(.top, 40)
                        } else if filteredRecords.isEmpty {
                            EmptyStateView(
                                icon: "📏",
                                title: "NO GROWTH RECORDS",
                                subtitle: "START TRACKING HEIGHT AND WEIGHT"
                            )
                        } else {
                            ForEach(filteredRecords) { record in
                                GrowthRecordCard(record: record, onEdit: {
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
            AddGrowthView { record in
                records.insert(record, at: 0)
            }
            .environment(appState)
        }
        .sheet(item: $editingRecord) { record in
            AddGrowthView(existingRecord: record) { updated in
                if let idx = records.firstIndex(where: { $0.id == updated.id }) {
                    records[idx] = updated
                }
            }
            .environment(appState)
        }
    }

    private func loadRecords() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        Task {
            do {
                let loaded = try await APIService.shared.getGrowthRecords(childId: childId)
                await MainActor.run {
                    records = loaded
                    isLoading = false
                }
            } catch {
                await MainActor.run { isLoading = false }
            }
        }
    }

    private func deleteRecord(_ record: GrowthRecord) {
        Task {
            do {
                try await APIService.shared.deleteGrowthRecord(id: record.id)
                await MainActor.run {
                    records.removeAll { $0.id == record.id }
                }
            } catch {}
        }
    }
}

// MARK: - Growth Stat Card

struct GrowthStatCard: View {
    let label: String
    let value: String
    let color: Color

    var body: some View {
        VStack(spacing: 8) {
            Text(label)
                .font(.pixelDisplay(8))
                .foregroundStyle(MC.textMuted)
                .tracking(0.5)

            Text(value)
                .font(.pixelDisplay(14))
                .foregroundStyle(MC.textPrimary)
                .tracking(1)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 18)
        .block3D(
            bg: color.opacity(0.85),
            border: MC.darkBrown,
            borderWidth: 4,
            shadowHeight: 5
        )
    }
}

// MARK: - Growth Record Card

struct GrowthRecordCard: View {
    let record: GrowthRecord
    var onEdit: (() -> Void)?
    let onDelete: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text(record.date.displayDate.uppercased())
                    .font(.pixelDisplay(9))
                    .foregroundStyle(MC.diamondCyan)
                    .tracking(0.5)

                Spacer()

                if let onEdit {
                    SmallBlockButton(systemImage: "pencil", color: MC.diamondCyan) {
                        onEdit()
                    }
                }

                SmallBlockButton(systemImage: "trash", color: MC.redstone) {
                    onDelete()
                }
            }

            HStack(spacing: 24) {
                if let h = record.height {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("HEIGHT")
                            .font(.pixelDisplay(7))
                            .foregroundStyle(MC.textMuted)
                            .tracking(0.5)
                        Text(String(format: "%.1f CM", h))
                            .font(.pixelDisplay(12))
                            .foregroundStyle(MC.diamondCyan)
                            .tracking(1)
                    }
                }
                if let w = record.weight {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("WEIGHT")
                            .font(.pixelDisplay(7))
                            .foregroundStyle(MC.textMuted)
                            .tracking(0.5)
                        Text(String(format: "%.1f KG", w))
                            .font(.pixelDisplay(12))
                            .foregroundStyle(MC.grassGreen)
                            .tracking(1)
                    }
                }
            }

            if let notes = record.notes, !notes.isEmpty {
                Text(notes.uppercased())
                    .font(.pixelBody(14))
                    .foregroundStyle(MC.textMuted)
                    .lineLimit(2)
            }
        }
        .padding(16)
        .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 5)
    }
}

// MARK: - Growth Chart

struct GrowthChartView: View {
    let records: [GrowthRecord]

    private var sortedRecords: [GrowthRecord] {
        records.sorted { a, b in
            let da = DateFormatter.yyyyMMdd.date(from: a.date) ?? Date.distantPast
            let db = DateFormatter.yyyyMMdd.date(from: b.date) ?? Date.distantPast
            return da < db
        }
    }

    var body: some View {
        Chart {
            ForEach(sortedRecords) { record in
                let date = DateFormatter.yyyyMMdd.date(from: record.date) ?? Date()
                if let h = record.height {
                    LineMark(
                        x: .value("Date", date),
                        y: .value("Height", h),
                        series: .value("Type", "Height")
                    )
                    .foregroundStyle(MC.diamondCyan)
                    .symbol {
                        Rectangle().fill(MC.diamondCyan).frame(width: 8, height: 8)
                    }
                }
                if let w = record.weight {
                    LineMark(
                        x: .value("Date", date),
                        y: .value("Weight", w),
                        series: .value("Type", "Weight")
                    )
                    .foregroundStyle(MC.grassGreen)
                    .symbol {
                        Circle().fill(MC.grassGreen).frame(width: 8, height: 8)
                    }
                }
            }
        }
        .chartForegroundStyleScale([
            "Height": MC.diamondCyan,
            "Weight": MC.grassGreen
        ])
        .chartXAxis {
            AxisMarks { _ in
                AxisGridLine().foregroundStyle(MC.darkBrown)
                AxisValueLabel().foregroundStyle(MC.textMuted).font(.pixelBody(10))
            }
        }
        .chartYAxis {
            AxisMarks { _ in
                AxisGridLine().foregroundStyle(MC.darkBrown)
                AxisValueLabel().foregroundStyle(MC.textMuted).font(.pixelBody(10))
            }
        }
        .frame(height: 220)
    }
}
