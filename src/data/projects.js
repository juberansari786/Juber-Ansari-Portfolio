/**
 * @typedef {object} Project
 * @property {string} id Unique, stable identifier.
 * @property {string} slug Folder-friendly name, e.g. "wastelens-ai".
 * @property {string} title
 * @property {boolean} published Only true entries reach the browser.
 * @property {boolean} [featured] Also show the large presentation.
 * @property {number} [order] Lowest first. Omit to place last.
 * @property {string} [subtitle]
 * @property {string} [shortDescription]
 * @property {string} [description]
 * @property {string} [category] Separate multiple categories with commas.
 * @property {number|string} [year]
 * @property {string[]} [technologies]
 * @property {string[]} [features]
 * @property {string} [problem]
 * @property {string} [solution]
 * @property {string} [role]
 * @property {string} [status]
 * @property {string} [coverImage] Local path starting with /images/projects/.
 * @property {string} [coverAlt]
 * @property {string} [mobileImage] Optional portrait screen for a device pairing.
 * @property {string} [mobileAlt]
 * @property {(string|{src:string,alt:string})[]} [screenshots]
 * @property {string} [githubUrl] Absolute HTTPS repository URL.
 * @property {string} [liveUrl] Absolute HTTPS URL.
 * @property {string} [accentColor] Six hexadecimal digits with or without #.
 * @property {string} [imageNote] Context for demonstration data, etc.
 * @property {string} [architecture]
 * @property {{tables:string[], relationship:string}[]} [database]
 * @property {string} [ruleSummary]
 * @property {{name:string, explanation:string}[]} [rules]
 */

/** @type {Project[]} */
export const projects = [
  // ======================================================
  // ADD YOUR NEW PROJECT HERE
  //
  // 1. Copy the project template below.
  // 2. Paste it inside the projects array.
  // 3. Replace the sample values with your project details.
  // 4. Add images inside public/images/projects/.
  // 5. Save this file.
  //
  // Your new project will automatically appear on the website.
  // You do not need to modify the project components or CSS.
  // ======================================================
  //
  // Select your pasted object and toggle line comments with Ctrl+/ in VS Code.
  // {
  //   id: "my-new-project",
  //   slug: "my-new-project",
  //   title: "My New Project",
  //   subtitle: "Short project subtitle",
  //   shortDescription: "Brief summary of the project",
  //   description: "Complete project description",
  //   category: "Full Stack Development",
  //   year: 2027,
  //   technologies: ["HTML", "CSS", "JavaScript", "React.js"],
  //   features: ["First project feature", "Second project feature"],
  //   problem: "Problem addressed by the project",
  //   solution: "How the project solves the problem",
  //   role: "Developer",
  //   coverImage: "/images/projects/my-new-project/cover.webp",
  //   coverAlt: "Describe the project cover",
  //   screenshots: ["/images/projects/my-new-project/screenshot-01.webp"],
  //   githubUrl: "",
  //   liveUrl: "",
  //   featured: false,
  //   published: true,
  //   status: "Completed",
  //   accentColor: "D32F45",
  //   order: 3,
  // },
  {
    id: "wastelens-ai",
    slug: "wastelens-ai",
    title: "WasteLens AI",
    subtitle: "Smart Kitchens. Less Waste. Better Decisions.",
    shortDescription:
      "A restaurant dashboard that traces food waste back to ingredients, recipes and orders. See what to use first and how much to prepare tomorrow.",
    description:
      "WasteLens AI helps restaurants track ingredients from purchase to service. It shows where food goes to waste, what each loss costs and which changes the kitchen can make before the next shift.",
    category: "Artificial Intelligence, Full-Stack Development, Sustainability",
    year: 2026,
    technologies: [
      "Python", "Flask", "SQLite", "Chart.js", "HTML", "CSS", "JavaScript",
      "Rule-Based AI", "Vercel",
    ],
    problem:
      "The cost of a discarded dish depends on the ingredients that went into it. A single waste total hides whether food expired in storage, stayed in the kitchen or came back on a plate.",
    solution:
      "Recipes link each dish to the stock it uses. Serving an order deducts those quantities automatically. The waste log separates spoilage, over-preparation and plate leftovers so the team can act on the cause.",
    role: "Developer",
    features: [
      "Track ingredient quantities, unit costs and expiry dates.",
      "Check how many portions the kitchen can make from available stock.",
      "Record orders and deduct recipe ingredients as dishes go out.",
      "Log waste by source and compare losses in interactive charts.",
      "Archive daily reports and carry usable stock into the next day.",
      "Explore 14 days of sample records on mobile or desktop in light or dark mode.",
    ],
    architecture:
      "A Flask application serves the interface and handles inventory, order and waste updates. SQLite stores the records. Python evaluates the rules, and Chart.js plots trends in cost and efficiency. The Vercel demo uses temporary storage.",
    database: [
      {
        tables: ["raw_materials", "menu_items", "recipes"],
        relationship:
          "Each recipe row links one ingredient to one dish. Both the ingredient and the dish can appear in many recipe rows.",
      },
      {
        tables: ["orders", "order_items"],
        relationship:
          "An order can have many line items. Each line refers to a menu item that can appear across many orders.",
      },
      {
        tables: ["waste_logs"],
        relationship:
          "Each entry can reference a raw material, a menu item or an order, depending on the source of the waste.",
      },
      {
        tables: ["system_state", "daily_reports"],
        relationship:
          "Two independent tables keep the current operating state and the archived daily reports.",
      },
    ],
    ruleSummary:
      "WasteLens uses explainable rules. It compares stock counts, sales and logged waste against fixed thresholds, then suggests what to change. The calculations require no trained machine learning model.",
    rules: [
      {
        name: "Expiry risk",
        explanation:
          "Prioritize usable ingredients that expire within two days.",
      },
      {
        name: "Waste reduction",
        explanation:
          "When waste exceeds 20% or keeps recurring, suggest a smaller portion or batch.",
      },
      {
        name: "Demand",
        explanation:
          "If at least 85% of planned portions sell and waste stays below 5%, suggest preparing 15–20% more.",
      },
      {
        name: "Stock variance",
        explanation:
          "Flag a discrepancy when the physical count falls more than 5% below recorded stock.",
      },
    ],
    coverImage: "/images/projects/wastelens-ai/dashboard.png",
    coverAlt: "WasteLens AI dashboard with costs for expired stock, over-preparation and plate leftovers",
    mobileImage: "/images/projects/wastelens-ai/mobile-reports.png",
    mobileAlt: "Daily cost and efficiency report on a phone",
    screenshots: [
      {
        src: "/images/projects/wastelens-ai/dashboard.png",
        alt: "Dashboard showing costs by source and the waste audit trail",
      },
      {
        src: "/images/projects/wastelens-ai/menu.png",
        alt: "Recipe costs, available portions and ingredients nearing expiry",
      },
      {
        src: "/images/projects/wastelens-ai/reports.png",
        alt: "Daily report comparing waste costs with kitchen efficiency",
      },
      {
        src: "/images/projects/wastelens-ai/mobile-reports.png",
        alt: "Daily report in the mobile layout",
      },
    ],
    imageNote: "The live dashboard and screenshots use demonstration data.",
    githubUrl: "https://github.com/juberansari786/WasteLens-AI",
    liveUrl: "https://j-wastelens-ai.vercel.app/",
    featured: true,
    published: true,
    status: "Live demo",
    accentColor: "119565",
    order: 1,
  },
  {
    id: "video-streaming",
    slug: "video-streaming",
    title: "Video Streaming Web Application",
    shortDescription: "A responsive React player for watching videos from a source link.",
    description:
      "Paste a video source link to watch it in the browser. The interface adapts to the available screen space, from a phone in portrait orientation to a desktop display.",
    category: "Web Development",
    technologies: ["React.js", "JavaScript", "HTML", "CSS"],
    problem:
      "A video link should be easy to open and watch across devices, even when screen size and available controls change.",
    solution:
      "Reusable React components handle the source link and player. Frontend state keeps the selected source in sync with the player as the layout adapts.",
    features: [
      "Play videos directly from a source link.",
      "Use the same viewing controls across screen sizes.",
      "Manage playback state in reusable React components.",
    ],
    coverImage: "/images/projects/video-streaming/cover.svg",
    coverAlt: "Abstract red play symbol built from overlapping frames",
    githubUrl: "",
    liveUrl: "",
    featured: false,
    published: true,
    accentColor: "D32F45",
    order: 2,
  },
];
