export interface ChecklistItem {
  id: string;
  title: string;
  category: "motor" | "language" | "social" | "cognitive";
  ageRange: string;
}

const categoryLabels: Record<ChecklistItem["category"], string> = {
  motor: "Motor",
  language: "Language",
  social: "Social",
  cognitive: "Cognitive",
};

const milestoneChecklist: ChecklistItem[] = [
  // 0-1 years
  { id: "m-0-1", title: "Holds head up", category: "motor", ageRange: "0-1" },
  { id: "m-0-2", title: "Rolls over", category: "motor", ageRange: "0-1" },
  { id: "m-0-3", title: "Sits without support", category: "motor", ageRange: "0-1" },
  { id: "m-0-4", title: "Crawls", category: "motor", ageRange: "0-1" },
  { id: "l-0-1", title: "Babbles (ba-ba, da-da)", category: "language", ageRange: "0-1" },
  { id: "l-0-2", title: "Responds to own name", category: "language", ageRange: "0-1" },
  { id: "l-0-3", title: "Says first word", category: "language", ageRange: "0-1" },
  { id: "s-0-1", title: "Smiles at people", category: "social", ageRange: "0-1" },
  { id: "s-0-2", title: "Shows stranger anxiety", category: "social", ageRange: "0-1" },
  { id: "c-0-1", title: "Follows moving objects with eyes", category: "cognitive", ageRange: "0-1" },
  { id: "c-0-2", title: "Finds hidden objects", category: "cognitive", ageRange: "0-1" },

  // 1-2 years
  { id: "m-1-1", title: "Walks independently", category: "motor", ageRange: "1-2" },
  { id: "m-1-2", title: "Climbs on furniture", category: "motor", ageRange: "1-2" },
  { id: "m-1-3", title: "Stacks 2-4 blocks", category: "motor", ageRange: "1-2" },
  { id: "l-1-1", title: "Says 10+ words", category: "language", ageRange: "1-2" },
  { id: "l-1-2", title: "Points to things they want", category: "language", ageRange: "1-2" },
  { id: "l-1-3", title: "Follows simple instructions", category: "language", ageRange: "1-2" },
  { id: "s-1-1", title: "Plays alongside other children", category: "social", ageRange: "1-2" },
  { id: "s-1-2", title: "Shows affection to familiar people", category: "social", ageRange: "1-2" },
  { id: "c-1-1", title: "Sorts shapes and colors", category: "cognitive", ageRange: "1-2" },
  { id: "c-1-2", title: "Plays simple pretend games", category: "cognitive", ageRange: "1-2" },

  // 2-3 years
  { id: "m-2-1", title: "Runs well", category: "motor", ageRange: "2-3" },
  { id: "m-2-2", title: "Kicks a ball", category: "motor", ageRange: "2-3" },
  { id: "m-2-3", title: "Walks up and down stairs", category: "motor", ageRange: "2-3" },
  { id: "l-2-1", title: "Uses 2-3 word sentences", category: "language", ageRange: "2-3" },
  { id: "l-2-2", title: "Names familiar objects", category: "language", ageRange: "2-3" },
  { id: "l-2-3", title: "Understands 'in', 'on', 'under'", category: "language", ageRange: "2-3" },
  { id: "s-2-1", title: "Shows concern for crying friend", category: "social", ageRange: "2-3" },
  { id: "s-2-2", title: "Takes turns in games", category: "social", ageRange: "2-3" },
  { id: "c-2-1", title: "Completes 3-4 piece puzzles", category: "cognitive", ageRange: "2-3" },
  { id: "c-2-2", title: "Understands concept of 'two'", category: "cognitive", ageRange: "2-3" },

  // 3-5 years
  { id: "m-3-1", title: "Hops on one foot", category: "motor", ageRange: "3-5" },
  { id: "m-3-2", title: "Catches a bounced ball", category: "motor", ageRange: "3-5" },
  { id: "m-3-3", title: "Uses scissors", category: "motor", ageRange: "3-5" },
  { id: "m-3-4", title: "Draws a person with 3+ body parts", category: "motor", ageRange: "3-5" },
  { id: "l-3-1", title: "Tells stories", category: "language", ageRange: "3-5" },
  { id: "l-3-2", title: "Speaks clearly enough for strangers", category: "language", ageRange: "3-5" },
  { id: "l-3-3", title: "Knows some letters and numbers", category: "language", ageRange: "3-5" },
  { id: "s-3-1", title: "Plays cooperatively with others", category: "social", ageRange: "3-5" },
  { id: "s-3-2", title: "Understands rules in games", category: "social", ageRange: "3-5" },
  { id: "c-3-1", title: "Counts to 10", category: "cognitive", ageRange: "3-5" },
  { id: "c-3-2", title: "Understands time concepts (morning, night)", category: "cognitive", ageRange: "3-5" },

  // 5-8 years
  { id: "m-5-1", title: "Rides a bicycle", category: "motor", ageRange: "5-8" },
  { id: "m-5-2", title: "Ties shoelaces", category: "motor", ageRange: "5-8" },
  { id: "m-5-3", title: "Writes name clearly", category: "motor", ageRange: "5-8" },
  { id: "l-5-1", title: "Reads simple books", category: "language", ageRange: "5-8" },
  { id: "l-5-2", title: "Writes simple sentences", category: "language", ageRange: "5-8" },
  { id: "l-5-3", title: "Uses past tense correctly", category: "language", ageRange: "5-8" },
  { id: "s-5-1", title: "Has best friends", category: "social", ageRange: "5-8" },
  { id: "s-5-2", title: "Shows empathy", category: "social", ageRange: "5-8" },
  { id: "c-5-1", title: "Does simple addition and subtraction", category: "cognitive", ageRange: "5-8" },
  { id: "c-5-2", title: "Understands cause and effect", category: "cognitive", ageRange: "5-8" },

  // 8-12 years
  { id: "m-8-1", title: "Skilled in a sport", category: "motor", ageRange: "8-12" },
  { id: "m-8-2", title: "Writes neatly and quickly", category: "motor", ageRange: "8-12" },
  { id: "l-8-1", title: "Reads chapter books independently", category: "language", ageRange: "8-12" },
  { id: "l-8-2", title: "Writes organized paragraphs", category: "language", ageRange: "8-12" },
  { id: "s-8-1", title: "Navigates peer pressure", category: "social", ageRange: "8-12" },
  { id: "s-8-2", title: "Shows independence and responsibility", category: "social", ageRange: "8-12" },
  { id: "c-8-1", title: "Thinks abstractly", category: "cognitive", ageRange: "8-12" },
  { id: "c-8-2", title: "Plans and organizes tasks", category: "cognitive", ageRange: "8-12" },
];

const ageRanges = ["0-1", "1-2", "2-3", "3-5", "5-8", "8-12"];

const ageRangeLabels: Record<string, string> = {
  "0-1": "0-1 years",
  "1-2": "1-2 years",
  "2-3": "2-3 years",
  "3-5": "3-5 years",
  "5-8": "5-8 years",
  "8-12": "8-12 years",
};

export { milestoneChecklist, ageRanges, ageRangeLabels, categoryLabels };
