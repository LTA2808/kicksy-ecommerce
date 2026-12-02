export type BlogSection = {
  heading: string;
  paragraphs: string[];
  checklist?: string[];
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  introduction: string;
  sections: BlogSection[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "inspect-pre-owned-sneakers",
    title: "How to Inspect Pre-owned Sneakers Before Buying",
    excerpt:
      "A practical, photo-led checklist for looking beyond the first impression.",
    introduction:
      "A listing can only show so much. Before deciding on a pre-owned pair, look for clear evidence of wear, ask focused questions and make sure you understand what has—and has not—been checked.",
    sections: [
      {
        heading: "Start with a complete photo set",
        paragraphs: [
          "Ask to see both shoes from the outside and inside, plus the toe, heel, outsole, tongue label and any areas the seller has described as damaged. Close-ups help reveal details that a styled or distant image can hide.",
          "Images should represent the specific pair being offered. If photos are illustrative, stock images or sample visuals, treat them as references rather than evidence of the item’s condition.",
        ],
        checklist: [
          "Both shoes shown together and separately",
          "Outsoles, heel edges, toe boxes and insoles in focus",
          "Close-ups of every stated defect or repair",
          "Lighting that makes color and surface texture visible",
        ],
      },
      {
        heading: "Check structure and wear points",
        paragraphs: [
          "Look for sole separation, uneven outsole wear, deep creases, torn lining, damaged eyelets and loose stitching. Wear can differ between the left and right shoe, so inspect both rather than assuming they match.",
          "Ask whether the shoes have been repaired, repainted, washed or fitted with replacement insoles. Those details can affect appearance, comfort and care.",
        ],
      },
      {
        heading: "Ask questions—and keep expectations realistic",
        paragraphs: [
          "Useful questions include how the pair was stored, whether there are odors or repairs not visible in photos, and how the seller determined the labeled size. A seller’s answer is information to assess, not independent verification.",
          "A label or photo cannot establish authenticity by itself. If authenticity matters, seek a qualified independent assessment; never treat an online listing or a marketplace label as proof unless a real verification process is documented.",
        ],
      },
    ],
  },
  {
    slug: "understanding-condition-grades",
    title: "Understanding Sneaker Condition Grades",
    excerpt:
      "Condition labels are shorthand. Learn what details to ask for before relying on one.",
    introduction:
      "Words such as “Like New,” “Good” and “Fair” are not universal measurements. Their meaning can differ between sellers, platforms and projects, so a grade should always be supported by a plain-language description and clear photos.",
    sections: [
      {
        heading: "Treat a grade as a starting point",
        paragraphs: [
          "A grade summarizes an overall impression; it does not describe every mark or predict how a shoe will feel. Two pairs with the same label can have different wear patterns, repairs or storage histories.",
          "Ask what criteria the seller uses. A useful guide explains how it considers the upper, lining, outsole, structure and any modifications, while making clear that the assessment is subjective.",
        ],
      },
      {
        heading: "Look for specific, observable details",
        paragraphs: [
          "“Good condition” is less useful than “creases across the toe, worn heel tread and intact stitching.” Descriptions should distinguish visible wear from unknowns and mention defects that could affect fit or use.",
          "Photos should support the description. If an area is not shown clearly, ask for a close-up rather than assuming there is no wear.",
        ],
        checklist: [
          "Creasing, scuffs and discoloration",
          "Outsole wear and sole separation",
          "Lining, footbed and heel-collar condition",
          "Repairs, replacements or missing accessories",
        ],
      },
      {
        heading: "Make the grade transparent",
        paragraphs: [
          "A responsible listing defines its own grading scale and avoids presenting a grade as a guarantee. A buyer should be able to understand the condition without interpreting marketing language.",
          "KICKSY’s displayed grades are fictional educational examples. They are not the result of physical inspections and do not describe real inventory.",
        ],
      },
    ],
  },
  {
    slug: "choose-the-right-sneaker-size",
    title: "How to Choose the Right Sneaker Size",
    excerpt:
      "Use measurements, model-specific guidance and fit questions—not a size number alone.",
    introduction:
      "A size label is useful, but it cannot guarantee fit. Shoe shape, width, materials, socks and personal preference all matter, and the same nominal size can feel different across models.",
    sections: [
      {
        heading: "Measure both feet carefully",
        paragraphs: [
          "Stand on a sheet of paper in the socks you expect to wear. Mark the back of the heel and the tip of the longest toe, then measure the distance. Repeat for the other foot; use the larger measurement as a starting point.",
          "If possible, measure later in the day when your feet may be a little larger. This is a practical comparison method, not a substitute for a clinician’s advice or a brand’s fit guide.",
        ],
      },
      {
        heading: "Compare with the exact model",
        paragraphs: [
          "Use the manufacturer’s sizing guidance for the specific model, and compare with a pair you already own that fits well. Consider width and toe-box shape as well as length.",
          "For a pre-owned pair, ask whether the insole is original, whether the lining has changed and how the shoe was stored. Material compression or replacement parts may affect the feel.",
        ],
        checklist: [
          "Compare both feet, not only one",
          "Use the same sock thickness you plan to wear",
          "Check model-specific sizing and width notes",
          "Ask for the labeled size and any known fit history",
        ],
      },
      {
        heading: "Remember the limits of online sizing",
        paragraphs: [
          "A seller’s measurement may be taken differently from yours, and an EU label alone does not tell you the exact internal length or width. Ask how any measurement was taken and treat it as an estimate.",
          "KICKSY is an educational demo. Its fictional size labels are examples only and cannot be used to confirm fit or availability.",
        ],
      },
    ],
  },
  {
    slug: "cleaning-and-caring-for-pre-owned-sneakers",
    title: "Cleaning and Caring for Pre-owned Sneakers",
    excerpt:
      "A cautious care routine that starts with materials, small tests and patient drying.",
    introduction:
      "Cleaning methods depend on the materials and construction. Begin gently, check care instructions where available and test any product on a small, hidden area before treating the whole shoe.",
    sections: [
      {
        heading: "Prepare before cleaning",
        paragraphs: [
          "Remove loose dirt with a soft, dry brush. Take out laces and removable insoles if they can be removed without force. Identify the materials first: leather, suede, mesh and synthetic coatings can react differently to water and cleaners.",
          "If a shoe has peeling coatings, a loose sole, delicate dye or unknown repairs, stop and seek advice from a shoe-care professional rather than scrubbing the damaged area.",
        ],
      },
      {
        heading: "Use a gentle, material-aware method",
        paragraphs: [
          "For washable fabric, a small amount of mild cleaner on a damp cloth or soft brush is a cautious starting point. Work in a small area, avoid soaking the shoe and follow the cleaner’s directions. Use products specifically intended for suede or other delicate materials.",
          "Do not mix cleaning chemicals. Avoid bleach, excessive heat and machine washing unless the maker explicitly says the shoe is suitable; these can alter color, shape or adhesives.",
        ],
        checklist: [
          "Test a hidden area first",
          "Use minimal moisture and gentle pressure",
          "Keep different materials and colors in mind",
          "Air-dry at room temperature, away from direct heat",
        ],
      },
      {
        heading: "Dry, store and maintain",
        paragraphs: [
          "Let the shoes dry fully in a ventilated place. Avoid radiators, hair dryers and direct high heat. Once dry, replace clean laces and store the pair away from damp conditions and prolonged direct sunlight.",
          "This is general educational guidance, not a guarantee of results. Follow product instructions and get professional help for valuable, delicate or structurally damaged footwear.",
        ],
      },
    ],
  },
  {
    slug: "why-re-commerce-matters-for-sneaker-culture",
    title: "Why Re-commerce Matters for Sneaker Culture",
    excerpt:
      "How passing pairs on can support access, personal style and longer use—without simple impact claims.",
    introduction:
      "Sneakers carry stories: the places they have been, the way they were styled and the person who wore them. Re-commerce creates another way for those stories to continue, while asking buyers and sellers to be more transparent about condition and expectations.",
    sections: [
      {
        heading: "More routes into personal style",
        paragraphs: [
          "Pre-owned marketplaces can offer another route to exploring design and style. They can also make room for older colorways and individual preferences that are not tied to a new-season release.",
          "Access depends on the local selection, size availability, price, trust and delivery options. A secondhand model does not automatically make every item affordable or accessible.",
        ],
      },
      {
        heading: "Keep usable things in use",
        paragraphs: [
          "Passing on a wearable pair may extend the time it is used. Repair, careful cleaning and honest descriptions can help the next person decide whether a pair is suitable for them.",
          "Environmental outcomes are not automatic. They depend on what a purchase replaces, how far an item travels, how long it remains in use and other parts of its lifecycle. This project makes no quantified impact claim.",
        ],
      },
      {
        heading: "Build trust through clear information",
        paragraphs: [
          "A healthy re-commerce culture needs more than a transaction. It benefits from clear condition notes, realistic photos, respectful communication and straightforward ways to raise a concern.",
          "KICKSY is a student project exploring these ideas. Its current catalog and checkout are demonstrations, not an operating marketplace or evidence of real-world outcomes.",
        ],
      },
    ],
  },
];
