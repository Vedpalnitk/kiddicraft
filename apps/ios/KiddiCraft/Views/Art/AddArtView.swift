import SwiftUI
import PhotosUI

struct AddArtView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var date = Date()
    @State private var title = ""
    @State private var description = ""
    @State private var imageUrl = ""
    @State private var category = ""
    @State private var folder = ""
    @State private var isLoading = false
    @State private var errorMessage: String?
    @State private var selectedPhoto: PhotosPickerItem?
    @State private var pickedImageData: Data?

    var existingRecord: ArtRecord?
    var onSave: ((ArtRecord) -> Void)?

    private var isEditing: Bool { existingRecord != nil }

    private let categories = ["Drawing", "Painting", "Craft", "Sculpture", "Digital", "Other"]

    var body: some View {
        ZStack {
            Color.black.opacity(0.9).ignoresSafeArea()

            VStack(spacing: 0) {
                HStack {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 16, weight: .bold))
                            .foregroundStyle(MC.textPrimary)
                            .frame(width: 32, height: 32)
                    }
                    Spacer()
                    Text(isEditing ? "EDIT ART" : "ADD ART")
                        .mcHeading(size: 12)
                    Spacer()
                    Spacer().frame(width: 32)
                }
                .padding(16)

                ScrollView(showsIndicators: false) {
                    VStack(spacing: 16) {
                        VStack(spacing: 14) {
                            BlockDatePicker(label: "DATE", date: $date)

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "TITLE *")
                                BlockTextField(placeholder: "E.G. RAINBOW DRAGON", text: $title)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "DESCRIPTION")
                                BlockTextField(placeholder: "WHAT DID THEY CREATE?", text: $description)
                                    .textInputAutocapitalization(.sentences)
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "CATEGORY")
                                ScrollView(.horizontal, showsIndicators: false) {
                                    HStack(spacing: 8) {
                                        ForEach(categories, id: \.self) { cat in
                                            Button {
                                                category = cat
                                            } label: {
                                                Text(cat.uppercased())
                                                    .font(.pixelDisplay(7))
                                                    .foregroundStyle(MC.textPrimary)
                                                    .tracking(0.5)
                                                    .padding(.horizontal, 12)
                                                    .padding(.vertical, 6)
                                                    .background(
                                                        category == cat ? MC.grassGreen : MC.inputBg
                                                    )
                                                    .overlay(
                                                        Rectangle()
                                                            .strokeBorder(
                                                                category == cat ? MC.grassGreen : MC.darkBrown,
                                                                lineWidth: 2
                                                            )
                                                    )
                                            }
                                        }
                                    }
                                }
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "IMAGE")
                                PhotosPicker(selection: $selectedPhoto, matching: .images) {
                                    HStack(spacing: 8) {
                                        Image(systemName: "photo.fill")
                                            .font(.system(size: 14, weight: .bold))
                                        Text(pickedImageData != nil ? "PHOTO SELECTED" : "PICK FROM LIBRARY")
                                            .font(.pixelDisplay(8))
                                            .tracking(0.5)
                                    }
                                    .foregroundStyle(MC.textPrimary)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 10)
                                    .block3D(variant: pickedImageData != nil ? .grass : .stone, borderWidth: 3, shadowHeight: 3)
                                }
                                .onChange(of: selectedPhoto) {
                                    Task {
                                        if let data = try? await selectedPhoto?.loadTransferable(type: Data.self) {
                                            pickedImageData = data
                                            // Save to documents
                                            let filename = "art_\(UUID().uuidString).jpg"
                                            let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent(filename)
                                            try? data.write(to: url)
                                            imageUrl = url.absoluteString
                                        }
                                    }
                                }

                                if let data = pickedImageData, let uiImage = UIImage(data: data) {
                                    Image(uiImage: uiImage)
                                        .resizable()
                                        .scaledToFill()
                                        .frame(height: 120)
                                        .clipped()
                                        .overlay(
                                            Rectangle()
                                                .strokeBorder(MC.darkBrown, lineWidth: 3)
                                        )
                                }

                                if pickedImageData == nil {
                                    BlockTextField(placeholder: "OR ENTER URL", text: $imageUrl)
                                        .keyboardType(.URL)
                                }
                            }

                            VStack(alignment: .leading, spacing: 6) {
                                FieldLabel(text: "FOLDER")
                                BlockTextField(placeholder: "OPTIONAL FOLDER NAME", text: $folder)
                            }
                        }
                        .padding(16)
                        .block3D(bg: MC.dirtBrown, border: MC.darkBrown, borderWidth: 4, shadowHeight: 5)

                        if let error = errorMessage {
                            Text(error.uppercased())
                                .font(.pixelBody(14))
                                .foregroundStyle(MC.textPrimary)
                                .padding(12)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .block3D(bg: MC.redstone, border: MC.darkBrown, borderWidth: 3, shadowHeight: 3)
                        }

                        HStack(spacing: 12) {
                            PixelButton(title: "CANCEL", color: MC.stoneGray) {
                                dismiss()
                            }

                            if isLoading {
                                ProgressView().tint(MC.grassGreen).frame(maxWidth: .infinity, minHeight: 48)
                            } else if title.isEmpty {
                                PixelButtonDisabled(title: "SAVE ARTWORK")
                            } else {
                                PixelButton(title: "SAVE ARTWORK", color: MC.grassGreen) {
                                    save()
                                }
                            }
                        }

                        Spacer().frame(height: 20)
                    }
                    .padding(.horizontal, 16)
                }
            }
        }
    }

    private func save() {
        guard let childId = appState.selectedChild?.id else { return }
        isLoading = true
        errorMessage = nil
        Task {
            do {
                let req = ArtRequest(
                    date: DateFormatter.apiDate.string(from: date),
                    title: title,
                    description: description.isEmpty ? nil : description,
                    imageUrl: imageUrl.isEmpty ? nil : imageUrl,
                    category: category.isEmpty ? nil : category,
                    folder: folder.isEmpty ? nil : folder
                )
                let record: ArtRecord
                if let existing = existingRecord {
                    record = try await APIService.shared.updateArtRecord(id: existing.id, req)
                } else {
                    record = try await APIService.shared.addArtRecord(childId: childId, req)
                }
                await MainActor.run {
                    onSave?(record)
                    dismiss()
                }
            } catch {
                await MainActor.run {
                    errorMessage = error.localizedDescription
                    isLoading = false
                }
            }
        }
    }
}

extension AddArtView {
    init(existingRecord: ArtRecord, onSave: @escaping (ArtRecord) -> Void) {
        self.existingRecord = existingRecord
        self.onSave = onSave
        if let d = DateFormatter.yyyyMMdd.date(from: existingRecord.date) {
            _date = State(initialValue: d)
        }
        _title = State(initialValue: existingRecord.title)
        _description = State(initialValue: existingRecord.description ?? "")
        _imageUrl = State(initialValue: existingRecord.imageUrl ?? "")
        _category = State(initialValue: existingRecord.category ?? "")
        _folder = State(initialValue: existingRecord.folder ?? "")
    }
}
