import SwiftUI

struct MilestoneChecklistView: View {
    let childId: String
    let childBirthDate: String?

    @State private var selectedAgeRange: String
    @State private var completedItems: Set<String> = []

    private var userDefaultsKey: String { "checklist-\(childId)" }

    private var filteredItems: [ChecklistItem] {
        milestoneChecklist.filter { $0.ageRange == selectedAgeRange }
    }

    private var categories: [String] {
        Array(Set(filteredItems.map { $0.category })).sorted()
    }

    private var totalCount: Int { filteredItems.count }
    private var completedCount: Int {
        filteredItems.filter { completedItems.contains($0.id) }.count
    }

    init(childId: String, childBirthDate: String?) {
        self.childId = childId
        self.childBirthDate = childBirthDate
        // Auto-select age range based on birth date
        var defaultRange = "0-1"
        if let bd = childBirthDate {
            let isoFormatter = ISO8601DateFormatter()
            isoFormatter.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
            let fallback = ISO8601DateFormatter()
            let date = isoFormatter.date(from: bd) ?? fallback.date(from: bd) ?? DateFormatter.yyyyMMdd.date(from: bd)
            if let date {
                let years = Calendar.current.dateComponents([.year], from: date, to: Date()).year ?? 0
                if years < 1 { defaultRange = "0-1" }
                else if years < 2 { defaultRange = "1-2" }
                else if years < 3 { defaultRange = "2-3" }
                else if years < 5 { defaultRange = "3-5" }
                else if years < 8 { defaultRange = "5-8" }
                else { defaultRange = "8-12" }
            }
        }
        _selectedAgeRange = State(initialValue: defaultRange)
    }

    var body: some View {
        VStack(spacing: 12) {
            // Age range picker
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 6) {
                    ForEach(ageRanges, id: \.self) { range in
                        Button {
                            selectedAgeRange = range
                        } label: {
                            Text(ageRangeLabels[range] ?? range)
                                .font(.pixelDisplay(7))
                                .foregroundStyle(MC.textPrimary)
                                .tracking(0.5)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 6)
                                .background(selectedAgeRange == range ? MC.diamondCyan : MC.dirtBrown)
                                .overlay(
                                    Rectangle()
                                        .strokeBorder(MC.darkBrown, lineWidth: 2)
                                )
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 16)
            }

            // Progress bar
            VStack(spacing: 6) {
                HStack {
                    Text("PROGRESS")
                        .font(.pixelDisplay(8))
                        .foregroundStyle(MC.textPrimary)
                        .tracking(0.5)
                    Spacer()
                    Text("\(completedCount)/\(totalCount)")
                        .font(.pixelDisplay(8))
                        .foregroundStyle(MC.diamondCyan)
                        .tracking(0.5)
                }

                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Rectangle()
                            .fill(MC.inputBg)
                            .frame(height: 12)
                        Rectangle()
                            .fill(MC.diamondCyan)
                            .frame(width: totalCount > 0 ? geo.size.width * CGFloat(completedCount) / CGFloat(totalCount) : 0, height: 12)
                            .animation(.easeOut(duration: 0.3), value: completedCount)
                    }
                    .overlay(Rectangle().strokeBorder(MC.darkBrown, lineWidth: 2))
                }
                .frame(height: 12)
            }
            .padding(.horizontal, 16)

            // Checklist by category
            ForEach(categories, id: \.self) { cat in
                let catItems = filteredItems.filter { $0.category == cat }
                VStack(alignment: .leading, spacing: 8) {
                    Text(categoryLabels[cat] ?? cat.uppercased())
                        .font(.pixelDisplay(9))
                        .foregroundStyle(categoryColor(cat))
                        .tracking(0.5)

                    ForEach(catItems) { item in
                        Button {
                            toggleItem(item.id)
                        } label: {
                            HStack(spacing: 10) {
                                Image(systemName: completedItems.contains(item.id) ? "checkmark.square.fill" : "square")
                                    .font(.system(size: 18, weight: .bold))
                                    .foregroundStyle(completedItems.contains(item.id) ? MC.grassGreen : MC.textMuted)

                                Text(item.title.uppercased())
                                    .font(.pixelBody(14))
                                    .foregroundStyle(completedItems.contains(item.id) ? MC.textMuted : MC.textPrimary)
                                    .strikethrough(completedItems.contains(item.id))
                                    .frame(maxWidth: .infinity, alignment: .leading)
                            }
                            .padding(.vertical, 4)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(12)
                .block3D(variant: .dirt, borderWidth: 3, shadowHeight: 4)
                .padding(.horizontal, 16)
            }
        }
        .onAppear { loadCompleted() }
    }

    private func categoryColor(_ cat: String) -> Color {
        switch cat {
        case "motor": return MC.diamondCyan
        case "language": return MC.gold
        case "social": return MC.grassGreen
        case "cognitive": return MC.redstone
        default: return MC.textPrimary
        }
    }

    private func toggleItem(_ id: String) {
        if completedItems.contains(id) {
            completedItems.remove(id)
        } else {
            completedItems.insert(id)
        }
        saveCompleted()
    }

    private func loadCompleted() {
        if let data = UserDefaults.standard.data(forKey: userDefaultsKey),
           let items = try? JSONDecoder().decode(Set<String>.self, from: data) {
            completedItems = items
        }
    }

    private func saveCompleted() {
        if let data = try? JSONEncoder().encode(completedItems) {
            UserDefaults.standard.set(data, forKey: userDefaultsKey)
        }
    }
}
