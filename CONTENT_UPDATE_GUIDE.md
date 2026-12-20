# Update the portfolio in VS Code

Open the folder that contains `package.json`. Start the [local preview](#26-run-the-website-locally) before editing. Use **Ctrl+P** to open a file by path or **Ctrl+Shift+F** to find an editing comment. Limit the search to `src/data` to skip matches in this guide.

| What you want to change | Start here |
| --- | --- |
| [Projects and screenshots](#1-add-a-new-project) | [src/data/projects.js](src/data/projects.js) |
| [Certificates](#10-add-a-certificate) and [internships](#13-add-an-internship) | [certificates.js](src/data/certificates.js) and [experience.js](src/data/experience.js) |
| [Skills](#11-add-a-technical-skill), [education](#12-update-education) and [learning](#17-update-learning-technologies) | [skills.js](src/data/skills.js), [education.js](src/data/education.js) and [learning.js](src/data/learning.js) |
| [Competitions](#14-add-a-hackathon), [awards](#15-add-an-award) and [milestones](#16-update-achievements) | [hackathons.js](src/data/hackathons.js), [awards.js](src/data/awards.js) and [achievements.js](src/data/achievements.js) |
| [Resume](#18-replace-the-resume), [photos](#19-replace-profile-photographs), [links](#20-update-social-media-links) and [availability](#21-change-availability-status) | [profile.js](src/data/profile.js) and [socials.js](src/data/socials.js) |
| [Contact email](#22-change-contact-email-settings) | [.env.example](.env.example) and [email setup](docs/EMAIL.md) |
| [Colors](#23-change-theme-colors), [fonts](#24-modify-typography) and [motion](#25-reduce-or-adjust-animations) | [tokens.css](src/styles/tokens.css) and [site.js](src/config/site.js) |
| [Publish changes](#27-deploy-changes-through-github-and-vercel) | [README.md](README.md) |

For your name, introduction, location, languages and About paragraphs, search for `EDIT YOUR PERSONAL INFORMATION HERE` in `src/data/profile.js`.

**To add an entry**, paste a new `{ ... },` block between the list's opening `[` and closing `]`, beside the other entries. To change a field, replace the existing line so the key appears once. Keep the quotes around text and the comma after each entry. Replace all sample values with your own verified details. Press **Ctrl+S** and check the preview.

## 1. Add a new project

1. Create a folder such as `public/images/projects/my-new-project/` in the VS Code Explorer. Copy your cover and screenshots into it.
2. In [src/data/projects.js](src/data/projects.js), search for `ADD YOUR NEW PROJECT HERE`. Copy the commented example from `// {` through `// },` and paste it just below the template, inside `projects`. Select the pasted lines and press **Ctrl+/** to remove the comment marks. You can also paste the block below directly.
3. Give the project a unique `id` and `slug`. Use a short, lowercase slug that matches the folder name. Fill in the title and keep `published: true` to display the entry. The remaining fields are optional.

```js
{
  id: "my-new-project",
  slug: "my-new-project",
  title: "My New Project",
  shortDescription: "Who it helps and what it does.",
  description: "Explain what you built and how it works.",
  category: "Web Development, Accessibility",
  technologies: ["HTML", "CSS", "JavaScript"],
  features: ["Describe one feature a visitor can try."],
  coverImage: "/images/projects/my-new-project/cover.webp",
  coverAlt: "Describe the main screen.",
  screenshots: [],
  githubUrl: "",
  liveUrl: "",
  featured: false,
  published: true,
  accentColor: "D32F45",
  order: 3,
},
```

4. Save and open **Selected work**. Search for the title in **Project explorer**, choose a category and open the case study. This file controls the card, filters, counts and details. No changes to React or CSS are needed. Separate categories with commas and use six hex digits for the accent color. See [the project guide](docs/PROJECTS.md) for more fields.

If the project is missing, clear the filters, look for leftover `//` marks and check that `published` is `true` without quotes. Once you have checked the result, [publish the code and images together](#27-deploy-changes-through-github-and-vercel).

## 2. Upload a project cover

Drag a landscape image into the project folder. A 5∶3 image works well. Use WebP, PNG, JPG, JPEG, AVIF or a trusted SVG. Keep names simple, with letters, numbers, hyphens or underscores. Match capital letters exactly.

For `public/images/projects/my-new-project/cover.webp`, omit `public` in the data file. Without a usable cover, the card shows initials.

```js
coverImage: "/images/projects/my-new-project/cover.webp",
coverAlt: "Dashboard with a search field and recent results",
```

## 3. Add project screenshots

Copy the files into the same folder. Replace `screenshots: [],` with the captures in the order you want them shown. Include the cover here too if it should appear in the gallery.

```js
screenshots: [
  { src: "/images/projects/my-new-project/home.webp", alt: "Home screen before a search" },
  { src: "/images/projects/my-new-project/results.webp", alt: "Search results filtered by date" },
],
```

Check the next and previous controls in the case study. An empty list shows the cover. For a featured project, add `mobileImage` and `mobileAlt` beside `coverImage` to show a phone screenshot with the desktop view.

## 4. Add a GitHub link

Replace the repository field with your public HTTPS repository URL. For private code, leave `githubUrl: "",` to hide the source button.

```js
githubUrl: "https://github.com/your-account/your-repository",
```

## 5. Add a live project link

Replace the example URL with the public HTTPS address. Keep `liveUrl: "",` if there is no demo. Open both links from the case study in a signed-out browser.

```js
liveUrl: "https://your-project.example/",
```

## 6. Feature a project

Set `featured: true,` on a published project to show it above the explorer as well. Use `featured: false,` for the explorer only.

## 7. Hide a project

Set `published: false,` to remove it from the showcase, explorer, search and counts. Restore it with `published: true,`. Separate mentions in your bio, timeline or public GitHub activity can still appear. **Files in `public/` remain accessible by URL.** Keep private material out of the repository.

## 8. Reorder projects

Change `order` in each entry. Smaller numbers appear first in both lists. For example, `order: 1,` comes before `order: 3,`. Projects without an order come last.

## 9. Remove a project

Delete its whole block from `{` through the matching `},`. Keep the surrounding list and template. Search the workspace for its folder path before removing unused images. Check for separate mentions in the bio or timeline.

## 10. Add a certificate

1. Save a legible copy in `public/images/certificates/`. Check the details before sharing them publicly. Find the image's pixel width and height in its file properties.
2. Search for `ADD NEW CERTIFICATE HERE` in [certificates.js](src/data/certificates.js). Add an entry with a unique ID. Replace both example dimensions with the actual numbers.

```js
{
  id: "new-certificate",
  title: "Title printed on the certificate",
  organization: "Issuing organization",
  image: "/images/certificates/new-certificate.webp",
  width: 800,
  height: 560,
  credentialId: "",
  verificationUrl: "",
},
```

3. Add `completed`, `issued`, `duration` or a credential ID only when supported by the issuer. A public HTTPS `verificationUrl` enables **Verify**. The first entry opens by default. Select the new thumbnail in **Credentials** and open the full image.

## 11. Add a technical skill

For an optional example that visitors can tap or focus, add a line to the `contexts` object in [skills.js](src/data/skills.js). Match the technology name exactly. For example, after adding a skill named `Example`, use `'Example': 'Describe how you used this technology.',` and replace both strings with verified content.

Search for `ADD NEW SKILL HERE` in [skills.js](src/data/skills.js). Add a quoted name to the relevant `items` list and update `note` with how you used it. For a new group, paste a complete entry into `skills`. Give each group a distinct title.

```js
{
  title: "New skill group",
  items: ["New skill"],
  note: "Describe how you used this skill in a real project.",
},
```

## 12. Update education

Search for `UPDATE EDUCATION HERE` in [education.js](src/data/education.js). Edit the existing degree, college, university, location and subjects as needed. Update these three fields together. The year label is set by hand.

```js
start: 2024,
end: 2028,
year: "Third year",
```

Check **Education**, **Academic focus** and **Developer journey**. The timeline reads both years from this file. When graduation is confirmed, update the graduation entry in [journey.js](src/data/journey.js) and remove `expected: true`.

## 13. Add an internship

Search for `ADD NEW INTERNSHIP HERE` in [experience.js](src/data/experience.js). Insert the entry where you want it in **Internships**. To link a certificate, copy its `id` from `certificates.js` into `certificateId`. Leave that field blank until there is a matching certificate.

```js
{
  id: "new-internship",
  role: "Official internship title",
  program: "Organization or program",
  period: "Month–Month YYYY",
  summary: "Explain your contribution and what you learned.",
  certificateId: "",
},
```

Optional fields include `partners`, `length` and `status`. Add a separate milestone in [section 16](#16-update-achievements) if you want this on the journey timeline too.

## 14. Add a hackathon

In [hackathons.js](src/data/hackathons.js), find `ADD NEW HACKATHON HERE`. Add one entry per hackathon or competition you took part in. Use a public HTTPS project or event link if available.

```js
{
  date: "Month YYYY",
  title: "Official event name",
  detail: "Describe your role and what the team built.",
  link: "",
},
```

## 15. Add an award

Find `ADD NEW AWARD HERE` in [awards.js](src/data/awards.js). Copy the exact award title, date and issuer. Leave `link` blank if there is no public result.

```js
{
  date: "Month YYYY",
  title: "Official award title",
  detail: "Name the issuing organization and the reason for the award.",
  link: "",
},
```

Empty event and award lists stay hidden. To preview the layout with fictional samples, add `PREVIEW_RECOGNITION=1` to `.env.local` and restart `npm run dev`. Use this only for local development. Remove the line and restart to see your actual entries again.

## 16. Update achievements

1. Search for `ADD NEW ACHIEVEMENT HERE` in [achievements.js](src/data/achievements.js). Edit an existing entry in place, keeping its `id`, or paste a new one with a unique ID.

```js
{
  id: "new-milestone",
  date: "Month YYYY",
  title: "Name of the milestone",
  detail: "Describe the work you completed.",
},
```

2. New entries appear under **Other achievements**. To move one to the main timeline, insert the matching ID in chronological order inside `sequence` in [journey.js](src/data/journey.js). For this example, paste the following line.

```js
"new-milestone",
```

3. Removing the ID from `sequence` returns the entry to **Other achievements**. Remove both the ID and the entry in `achievements.js` to delete it completely.

## 17. Update learning technologies

Search for `UPDATE LEARNING TECHNOLOGIES HERE` in [learning.js](src/data/learning.js). Add quoted topic names to a group's `topics` list. These display as **Learning interests**. For example, this is the existing cloud group.

```js
{ title: "Cloud and DevOps", topics: ["Docker", "AWS fundamentals", "CI/CD", "GitHub Actions"] },
```

Only add a status if it is accurate. Replace one topic string with an object such as `{ name: "Docker", status: "goal" }` to label it **Future goal**. Use `"active"` for **Currently learning**. A plain string or `"interest"` keeps it as an interest.

## 18. Replace the resume

1. Save the updated PDF over `public/resume/juber-ansari-resume.pdf`. Keep the same filename so existing links still work.
2. If the filename changes, update `resume` in [profile.js](src/data/profile.js), for example `resume: "/resume/new-resume.pdf",`.
3. Try **View Resume** and **Download Resume**. Open the downloaded file and check that it is the new document.

## 19. Replace profile photographs

1. Replace the appropriate WebP files in `public/images/profile/`. The current images are 1500 × 2000 pixels. Keep a similar crop.

| Filename | Where to check |
| --- | --- |
| `hero.webp` | Opening portrait |
| `about.webp` | About section |
| `contact.webp` | Contact section |
| `social.webp` | Share preview at `/social-image` |

2. If you change a filename, update its path under `portraits` in [profile.js](src/data/profile.js). Use a path like `hero: "/images/profile/new-hero.webp",`. For the hero, About and contact photos, update the matching description under `portraitAlt`.
3. The decorative shapes follow the original hero pose. If they cover the new subject, set `showSculpture` to `false` in [site.js](src/config/site.js). Review the crop on a phone and a wide screen. Rebuild to refresh the share image.

## 20. Update social media links

Search for `UPDATE YOUR SOCIAL LINKS HERE` in [socials.js](src/data/socials.js). Edit the existing lines. Keep the platform names so the icons match. Replace `githubHandle` with the username alone. It controls the profile link and GitHub activity. Repository links are separate in `projects.js`.

```js
export const githubHandle = "your-username"
```

In the `socials` list, replace the relevant rows and keep the `.filter` code below the list.

```js
{ name: "LinkedIn", url: "https://www.linkedin.com/in/your-username/" },
{ name: "LeetCode", url: "https://leetcode.com/u/your-username/" },
```

## 21. Change availability status

Search for `UPDATE CAREER AVAILABILITY HERE` in [profile.js](src/data/profile.js). Edit the label or set `enabled` to `false` to hide the opening badge and change the heading near the resume to **Career interests**. Update `internships` and `interests` below it if your preferences change.

```js
availability: { enabled: true, label: "Open to opportunities" },
```

## 22. Change contact email settings

The public address comes from `email` in [profile.js](src/data/profile.js). The form sends to `CONTACT_TO_EMAIL` on the server. When changing inboxes, update both unless you want a separate private destination.

1. Follow [docs/EMAIL.md](docs/EMAIL.md) to verify a sender domain in Resend, create a sending key and obtain the Upstash Redis REST URL and read/write token for rate limiting.
2. In the VS Code PowerShell terminal, create `.env.local` beside `package.json` if it does not already exist.

```powershell
if (-not (Test-Path -LiteralPath .env.local)) {
  Copy-Item -LiteralPath .env.example -Destination .env.local
}
```

3. Fill in the five delivery settings in `.env.local`. Replace the placeholders with your own values. Use a sender on your verified domain. The visitor's email goes in Reply-To.

```dotenv
CONTACT_TO_EMAIL=juberansari7052912106@gmail.com
CONTACT_FROM_EMAIL=portfolio@your-domain.example
RESEND_API_KEY=your-resend-key
UPSTASH_REDIS_REST_URL=https://your-database.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-read-write-token
```

4. Restart `npm run dev` after changes. With valid credentials, the form sends real email even locally. Without delivery settings, visitors can use **Email Me Directly**. Update Vercel separately and redeploy for live changes.

Keep keys and tokens out of Git, `.env.example`, `src/data` and all `NEXT_PUBLIC_` variables. Never commit `.env.local`.

## 23. Change theme colors

In [src/styles/tokens.css](src/styles/tokens.css), replace the relevant lines inside `:root`. This example changes the background, text, accent and primary button.

```css
--bg: #101014;
--ink: #fafafa;
--red: #ff7385;
--action: #b51a35;
```

Check text, focus outlines and button hover states on light and dark areas. Project accents are set separately with `accentColor` in `projects.js`.

## 24. Modify typography

In [tokens.css](src/styles/tokens.css), `--display` controls headings, `--body` controls reading text and `--mono` controls technical labels. To use Inter for headings as well as body text, replace the three declarations with these lines.

```css
--display: var(--inter), sans-serif;
--body: var(--inter), sans-serif;
--mono: var(--jetbrains), monospace;
```

Restore `var(--space)` for Space Grotesk headings. The bundled fonts are loaded in [src/app/layout.jsx](src/app/layout.jsx). Check the name, buttons and long titles on a narrow screen.

## 25. Reduce or adjust animations

To keep a still graphic and turn off 3D and scroll effects, replace the `animation` line in [src/config/site.js](src/config/site.js).

```js
export const animation = { showSculpture: true, enable3D: false, enableScroll: false, maxDpr: 1.5 }
```

Tune color, spacing, connection distance and frame limits in [network.js](src/config/network.js). The `enable3D` switch controls Vanta NET. Set `showSculpture` to `false` to hide the static metal folds. Set `enable3D` and `enableScroll` back to `true` to restore the effects with the graphic enabled. In [tokens.css](src/styles/tokens.css), shorten `--fast` and `--slow` to speed up transitions that use them. Test with reduced motion enabled in your operating system too.

## 26. Run the website locally

Install Node.js 22.13.0 or newer with npm. In VS Code, open the folder containing `package.json` and `package-lock.json`. Select **Terminal → New Terminal** and run these commands on first setup.

```powershell
npm ci
npm run dev
```

Open the local URL printed in the terminal, usually [http://localhost:3000](http://localhost:3000). Keep the terminal open while editing. For later sessions, `npm run dev` is enough unless dependencies changed. Press **Ctrl+C** to stop. You can preview content before configuring [email delivery](#22-change-contact-email-settings).

## 27. Deploy changes through GitHub and Vercel

### Check your changes

1. Follow [section 26](#26-run-the-website-locally), configure [email settings](#22-change-contact-email-settings) and check your edits on desktop and mobile. Stop the development server.
2. Run each command below. Resolve any errors before pushing. See [README.md](README.md) for more on testing and deployment.

```powershell
npm run lint
npm test
npm run build
```

For optional browser checks with Chrome installed, run `npm run test:e2e` after the build. To check the copy-and-paste project workflow, start `npm run dev -- --hostname 127.0.0.1 --port 3035` and run `npm run test:future` in a second terminal. Let it finish before editing projects. It temporarily adds entries and images, then removes them.

### Connect and push to GitHub

1. In VS Code **Source Control**, stage your changes, including images and data together. For a first commit include the source, public assets, configuration, docs, tests, lockfile and `.gitignore`. Review the staged changes for secrets and private files. Then enter a message and commit.
2. Run `git remote -v` and `git branch --show-current`. If the project already has the right GitHub remote and tracking branch, use `git push`.
3. For a first push with no remote, [create an empty GitHub repository](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github). Copy its HTTPS address into the command below. This example assumes your branch is `main`.

```powershell
git remote add origin https://github.com/your-account/your-repository.git
git push -u origin main
```

### Deploy and verify

1. In Vercel, import the GitHub repository as a new project. Select the folder containing `package.json` and the Next.js preset. For an existing connected project, use its current settings.
2. Add the five delivery variables from section 22 to Vercel's [Production environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables). Set `NEXT_PUBLIC_SITE_URL` to your public HTTPS address without a page path. Leave it blank locally. `GITHUB_TOKEN` is optional for public GitHub activity.
3. Deploy. If you learn the final domain after the first deployment, update `NEXT_PUBLIC_SITE_URL` and redeploy. Check the build log and open the production URL.
4. Check the changed content, project links and images, certificate viewer, resume and direct email link. Open `/social-image` to verify the sharing preview.
5. Submit one live enquiry using an address you control and a unique subject. Check Resend's delivery log and search for that subject in the receiving Gmail account, including Spam. Confirm that Reply addresses the visitor. The on-screen success message confirms acceptance by Resend. Inbox delivery needs this separate check.
6. For automatic future updates, keep the [Git integration](https://vercel.com/docs/git) connected and confirm the production branch in Vercel. With automatic deployments enabled, push a work branch to review its preview, then merge into the production branch to publish. Verify the new production deployment after each update.

## Edit the navigation dock

Open [navigation.js](src/config/navigation.js) in VS Code. Keep entries in page order. Match each id to the HTML section id in the corresponding component. Import the Lucide icon and set the label. Use compact for the four primary phone destinations. Other entries automatically appear under More on narrow screens. The résumé comes from [profile.js](src/data/profile.js).

Layout and movement live in [Navigation.module.css](src/components/layout/Navigation.module.css). If you add destinations, check available width for labels and available height for the side rail. Run npm run build and npm run test:e2e against a fresh production preview.
