# Update your projects in VS Code

Edit [src/data/projects.js](../src/data/projects.js) for every project. The same file powers Selected work, the project explorer, search, category filters, counts and case studies.

## 1. Add a project

1. Open the portfolio folder in VS Code. Run `npm run dev` from its terminal.
2. Create `public/images/projects/my-new-project/` and copy in your images. Use your own short folder name in place of `my-new-project`.
3. Open `src/data/projects.js`. Search for `ADD YOUR NEW PROJECT HERE`.
4. Copy the commented template from `// {` through `// },`. Paste it just below the template, inside the `projects` array. Select only the pasted lines and press **Ctrl+/** on Windows or **Cmd+/** on Mac to remove the comment marks.
5. Replace the sample text and paths. Give each entry a unique `id` and `slug`. Keep the comma after the closing brace.
6. Save the file. In the local preview, open **Selected work**, search for your project and open its case study.

You can also paste this shorter example directly into the array. Replace the sample data first.

```js
{
  id: "my-new-project",
  slug: "my-new-project",
  title: "My New Project",
  shortDescription: "One sentence about the people this project helps.",
  description: "Explain what the project does and how you built it.",
  category: "Web Development, Accessibility",
  technologies: ["HTML", "CSS", "JavaScript"],
  features: ["Describe a feature someone can try."],
  coverImage: "/images/projects/my-new-project/cover.webp",
  coverAlt: "Describe the cover image here.",
  screenshots: [
    { src: "/images/projects/my-new-project/search.webp", alt: "Search results on a phone" },
  ],
  githubUrl: "",
  liveUrl: "",
  featured: false,
  published: true,
  accentColor: "D32F45",
  order: 3,
},
```

Keep `id`, `slug`, `title` and `published`. Other fields are optional. Separate categories with commas. Use six hexadecimal digits for the accent. See the WasteLens entry for examples of `role`, `problem`, `solution`, `architecture`, database tables and decision rules.

## 2. Add a cover

Save the file at `public/images/projects/my-new-project/cover.webp`. In `coverImage`, use `/images/projects/my-new-project/cover.webp`. Leave off `public` and match upper and lower case exactly. Give `coverAlt` a short description.

Use WebP, PNG, JPG, JPEG, AVIF or your own trusted SVG. Stick to letters, numbers, hyphens and underscores in folder and file names. A landscape cover close to 5∶3 fits best. Without a cover, the site displays the project initials.

## 3. Add screenshots

Put real captures in the same folder. List them in viewing order. Each entry may be a file path or an object with a description. Use an empty array `[]` to show only the cover.

```js
screenshots: [
  { src: "/images/projects/my-new-project/home.webp", alt: "Home screen with recent searches" },
  { src: "/images/projects/my-new-project/results.webp", alt: "Filtered results" },
],
```

For a featured project, add `mobileImage` and `mobileAlt` alongside a desktop screenshot in `coverImage` to show both devices. Use `imageNote` to identify sample data.

## 4. Add the GitHub link

Use the full HTTPS repository address, such as `githubUrl: "https://github.com/your-name/your-repo",`. Replace both parts with the real account and repository names. Keep `githubUrl: "",` for a private or unavailable repository.

## 5. Add the live link

Set `liveUrl: "https://your-project.example/",` to the real HTTPS address. Leave `liveUrl: "",` when there is no public demo. The site omits buttons with missing or invalid links. Open both links in the preview to check their destinations.

## 6. Feature a project

Use `featured: true,` to give a published project a large presentation above the explorer. Use `featured: false,` to keep it in the explorer only.

## 7. Hide a project

Use `published: false,` to hide the project from the page, counts, search and categories. Restore it with `published: true,`. Files in `public/` remain accessible by URL. Keep private assets and sensitive data out of the repository.

## 8. Reorder projects

Set `order` to a number. Smaller numbers come first in both lists. For example, `order: 1,` appears before `order: 3,`. Entries without an order appear last.

## 9. Remove a project

Delete that project's entire object, from the opening `{` through its closing `},`. Leave the surrounding array and template intact. Remove unused images only after checking that other entries do not reference them.

## Publish your changes

Check the local preview on desktop and mobile. Run `npm run lint` and `npm run build`. In VS Code Source Control, stage the updated data file and project images, review the diff, commit and push to the connected GitHub repository.

If Git deployments are enabled, Vercel builds the update automatically. Merge the changes into the configured production branch to publish them. Open the deployed page and verify the project, screenshots and links.
