import Foundation

struct ChecklistItem: Identifiable {
    let id: String
    let title: String
    let category: String  // motor, language, social, cognitive
    let ageRange: String
}

let ageRanges = ["0-1", "1-2", "2-3", "3-5", "5-8", "8-12"]

let ageRangeLabels: [String: String] = [
    "0-1": "0-1 YEARS",
    "1-2": "1-2 YEARS",
    "2-3": "2-3 YEARS",
    "3-5": "3-5 YEARS",
    "5-8": "5-8 YEARS",
    "8-12": "8-12 YEARS",
]

let categoryLabels: [String: String] = [
    "motor": "MOTOR",
    "language": "LANGUAGE",
    "social": "SOCIAL",
    "cognitive": "COGNITIVE",
]

let milestoneChecklist: [ChecklistItem] = [
    // 0-1 years
    ChecklistItem(id: "0-1-motor-1", title: "Holds head up", category: "motor", ageRange: "0-1"),
    ChecklistItem(id: "0-1-motor-2", title: "Rolls over", category: "motor", ageRange: "0-1"),
    ChecklistItem(id: "0-1-motor-3", title: "Sits without support", category: "motor", ageRange: "0-1"),
    ChecklistItem(id: "0-1-motor-4", title: "Crawls", category: "motor", ageRange: "0-1"),
    ChecklistItem(id: "0-1-language-1", title: "Coos and babbles", category: "language", ageRange: "0-1"),
    ChecklistItem(id: "0-1-language-2", title: "Responds to name", category: "language", ageRange: "0-1"),
    ChecklistItem(id: "0-1-language-3", title: "Says first word", category: "language", ageRange: "0-1"),
    ChecklistItem(id: "0-1-social-1", title: "Social smile", category: "social", ageRange: "0-1"),
    ChecklistItem(id: "0-1-social-2", title: "Recognizes familiar faces", category: "social", ageRange: "0-1"),
    ChecklistItem(id: "0-1-social-3", title: "Stranger anxiety", category: "social", ageRange: "0-1"),
    ChecklistItem(id: "0-1-cognitive-1", title: "Tracks objects with eyes", category: "cognitive", ageRange: "0-1"),
    ChecklistItem(id: "0-1-cognitive-2", title: "Reaches for objects", category: "cognitive", ageRange: "0-1"),
    ChecklistItem(id: "0-1-cognitive-3", title: "Explores objects with hands and mouth", category: "cognitive", ageRange: "0-1"),
    ChecklistItem(id: "0-1-cognitive-4", title: "Finds hidden objects", category: "cognitive", ageRange: "0-1"),
    // 1-2 years
    ChecklistItem(id: "1-2-motor-1", title: "Walks independently", category: "motor", ageRange: "1-2"),
    ChecklistItem(id: "1-2-motor-2", title: "Climbs on furniture", category: "motor", ageRange: "1-2"),
    ChecklistItem(id: "1-2-motor-3", title: "Stacks blocks", category: "motor", ageRange: "1-2"),
    ChecklistItem(id: "1-2-motor-4", title: "Scribbles with crayon", category: "motor", ageRange: "1-2"),
    ChecklistItem(id: "1-2-language-1", title: "Says several words", category: "language", ageRange: "1-2"),
    ChecklistItem(id: "1-2-language-2", title: "Points to body parts", category: "language", ageRange: "1-2"),
    ChecklistItem(id: "1-2-language-3", title: "Follows simple instructions", category: "language", ageRange: "1-2"),
    ChecklistItem(id: "1-2-social-1", title: "Plays alongside other children", category: "social", ageRange: "1-2"),
    ChecklistItem(id: "1-2-social-2", title: "Shows affection", category: "social", ageRange: "1-2"),
    ChecklistItem(id: "1-2-social-3", title: "Imitates others", category: "social", ageRange: "1-2"),
    ChecklistItem(id: "1-2-cognitive-1", title: "Sorts shapes and colors", category: "cognitive", ageRange: "1-2"),
    ChecklistItem(id: "1-2-cognitive-2", title: "Begins make-believe play", category: "cognitive", ageRange: "1-2"),
    ChecklistItem(id: "1-2-cognitive-3", title: "Completes simple puzzles", category: "cognitive", ageRange: "1-2"),
    // 2-3 years
    ChecklistItem(id: "2-3-motor-1", title: "Runs well", category: "motor", ageRange: "2-3"),
    ChecklistItem(id: "2-3-motor-2", title: "Kicks a ball", category: "motor", ageRange: "2-3"),
    ChecklistItem(id: "2-3-motor-3", title: "Jumps with both feet", category: "motor", ageRange: "2-3"),
    ChecklistItem(id: "2-3-language-1", title: "Uses 2-3 word sentences", category: "language", ageRange: "2-3"),
    ChecklistItem(id: "2-3-language-2", title: "Names familiar objects", category: "language", ageRange: "2-3"),
    ChecklistItem(id: "2-3-language-3", title: "Understands 'in', 'on', 'under'", category: "language", ageRange: "2-3"),
    ChecklistItem(id: "2-3-social-1", title: "Takes turns in games", category: "social", ageRange: "2-3"),
    ChecklistItem(id: "2-3-social-2", title: "Shows concern for crying friend", category: "social", ageRange: "2-3"),
    ChecklistItem(id: "2-3-social-3", title: "Expresses a wide range of emotions", category: "social", ageRange: "2-3"),
    ChecklistItem(id: "2-3-cognitive-1", title: "Counts to 10", category: "cognitive", ageRange: "2-3"),
    ChecklistItem(id: "2-3-cognitive-2", title: "Understands concept of 'two'", category: "cognitive", ageRange: "2-3"),
    ChecklistItem(id: "2-3-cognitive-3", title: "Identifies colors", category: "cognitive", ageRange: "2-3"),
    // 3-5 years
    ChecklistItem(id: "3-5-motor-1", title: "Hops on one foot", category: "motor", ageRange: "3-5"),
    ChecklistItem(id: "3-5-motor-2", title: "Catches a bounced ball", category: "motor", ageRange: "3-5"),
    ChecklistItem(id: "3-5-motor-3", title: "Uses scissors", category: "motor", ageRange: "3-5"),
    ChecklistItem(id: "3-5-motor-4", title: "Draws a person with 3+ body parts", category: "motor", ageRange: "3-5"),
    ChecklistItem(id: "3-5-language-1", title: "Speaks clearly enough for strangers to understand", category: "language", ageRange: "3-5"),
    ChecklistItem(id: "3-5-language-2", title: "Tells stories", category: "language", ageRange: "3-5"),
    ChecklistItem(id: "3-5-language-3", title: "Knows first and last name", category: "language", ageRange: "3-5"),
    ChecklistItem(id: "3-5-social-1", title: "Plays cooperatively with others", category: "social", ageRange: "3-5"),
    ChecklistItem(id: "3-5-social-2", title: "Understands rules of games", category: "social", ageRange: "3-5"),
    ChecklistItem(id: "3-5-social-3", title: "Shows independence", category: "social", ageRange: "3-5"),
    ChecklistItem(id: "3-5-cognitive-1", title: "Counts 10+ objects", category: "cognitive", ageRange: "3-5"),
    ChecklistItem(id: "3-5-cognitive-2", title: "Draws shapes", category: "cognitive", ageRange: "3-5"),
    ChecklistItem(id: "3-5-cognitive-3", title: "Understands time concepts", category: "cognitive", ageRange: "3-5"),
    // 5-8 years
    ChecklistItem(id: "5-8-motor-1", title: "Rides a bicycle", category: "motor", ageRange: "5-8"),
    ChecklistItem(id: "5-8-motor-2", title: "Ties shoelaces", category: "motor", ageRange: "5-8"),
    ChecklistItem(id: "5-8-motor-3", title: "Writes name clearly", category: "motor", ageRange: "5-8"),
    ChecklistItem(id: "5-8-language-1", title: "Reads simple books", category: "language", ageRange: "5-8"),
    ChecklistItem(id: "5-8-language-2", title: "Writes simple sentences", category: "language", ageRange: "5-8"),
    ChecklistItem(id: "5-8-language-3", title: "Uses complex sentences", category: "language", ageRange: "5-8"),
    ChecklistItem(id: "5-8-social-1", title: "Forms close friendships", category: "social", ageRange: "5-8"),
    ChecklistItem(id: "5-8-social-2", title: "Understands others' perspectives", category: "social", ageRange: "5-8"),
    ChecklistItem(id: "5-8-social-3", title: "Follows multi-step directions", category: "social", ageRange: "5-8"),
    ChecklistItem(id: "5-8-cognitive-1", title: "Solves simple math problems", category: "cognitive", ageRange: "5-8"),
    ChecklistItem(id: "5-8-cognitive-2", title: "Understands cause and effect", category: "cognitive", ageRange: "5-8"),
    ChecklistItem(id: "5-8-cognitive-3", title: "Tells time", category: "cognitive", ageRange: "5-8"),
    // 8-12 years
    ChecklistItem(id: "8-12-motor-1", title: "Participates in organized sports", category: "motor", ageRange: "8-12"),
    ChecklistItem(id: "8-12-motor-2", title: "Develops handwriting fluency", category: "motor", ageRange: "8-12"),
    ChecklistItem(id: "8-12-motor-3", title: "Improves coordination and agility", category: "motor", ageRange: "8-12"),
    ChecklistItem(id: "8-12-language-1", title: "Reads chapter books independently", category: "language", ageRange: "8-12"),
    ChecklistItem(id: "8-12-language-2", title: "Writes multi-paragraph essays", category: "language", ageRange: "8-12"),
    ChecklistItem(id: "8-12-language-3", title: "Uses figurative language", category: "language", ageRange: "8-12"),
    ChecklistItem(id: "8-12-social-1", title: "Navigates peer pressure", category: "social", ageRange: "8-12"),
    ChecklistItem(id: "8-12-social-2", title: "Shows empathy and compassion", category: "social", ageRange: "8-12"),
    ChecklistItem(id: "8-12-social-3", title: "Resolves conflicts independently", category: "social", ageRange: "8-12"),
    ChecklistItem(id: "8-12-cognitive-1", title: "Abstract thinking develops", category: "cognitive", ageRange: "8-12"),
    ChecklistItem(id: "8-12-cognitive-2", title: "Plans and organizes independently", category: "cognitive", ageRange: "8-12"),
    ChecklistItem(id: "8-12-cognitive-3", title: "Develops personal interests and hobbies", category: "cognitive", ageRange: "8-12"),
]
