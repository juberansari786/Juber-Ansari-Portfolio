# Juber Ansari · Portfolio

A single-page Next.js portfolio with a responsive portrait, a Vanta NET background and metallic folds, searchable projects, a certificate gallery, a résumé and a server-side contact form.

[Editing guide](CONTENT_UPDATE_GUIDE.md) · [Project examples](docs/PROJECTS.md) · [Email setup](docs/EMAIL.md) · [Implementation and test report](docs/REPORT.md)

## Run locally in VS Code

Open the folder containing this file in **File → Open Folder**. Use Node.js 22.13 or newer with npm. In **Terminal → New Terminal** run the following commands for a fresh copy.

```powershell
npm ci
npm run dev
```

Open the address printed by Next.js, usually [localhost:3000](http://localhost:3000). Keep the terminal running. Press Ctrl+C to stop. If Windows blocks npm.ps1, use `npm.cmd` in place of `npm`. The lockfile is included. `npm install` also works.

After dependencies are installed you can press **F5** instead of running the dev command. The included [VS Code launch configuration](.vscode/launch.json) starts the app on port 3000 and opens the browser when ready. Stop any other dev session for this project first. Use the Next.js server for both the page and the API routes.

## Edit the portfolio

- **Add work** in [src/data/projects.js](src/data/projects.js). Search for `ADD YOUR NEW PROJECT HERE`, copy the commented template and remove the comment marks from your copy. Place actual screenshots under `public/images/projects/<slug>/`. The gallery, filters, featured work and case studies all use this list.
- **Update the profile** in [profile.js](src/data/profile.js), the profile URLs in [socials.js](src/data/socials.js) and interests in [learning.js](src/data/learning.js). The owner selected “Open to opportunities” and asked to display all learning topics as interests.
- **Add credentials** in [certificates.js](src/data/certificates.js) and save scans in `public/images/certificates/`. Set a matching certificate id in [experience.js](src/data/experience.js) to link the scan to an internship.
- **Replace the PDF** at `public/resume/juber-ansari-resume.pdf`. Both the viewing and download links point to that file. The original includes contact details, including a phone number. Publishing the file makes those details publicly accessible. No separate phone field appears on the page.
- **Tune the background** in [network.js](src/config/network.js). Keep the Vanta and Three.js versions pinned when editing the network.
- **Change the design** through [tokens.css](src/styles/tokens.css) and the graphics switches in [site.js](src/config/site.js). The photographed silhouette and its occlusion mask are specific to the current hero. See [replacing portraits](CONTENT_UPDATE_GUIDE.md#19-replace-profile-photographs).
- **Check sample records privately** by setting `PREVIEW_RECOGNITION=1` in `.env.local` and restarting local development. Fictional events and awards are marked as a group and isolated in `tests/fixtures`. Production ignores this flag. Keep it off during normal previews.

## Connect the services

Copy [.env.example](.env.example) to `.env.local` if you have not already created that file. Configure settings privately and restart Next.js after changes. The project needs no credentials to display the portfolio.

| Setting | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Server-side sending key |
| `CONTACT_FROM_EMAIL` | Plain email address on a domain verified by Resend |
| `CONTACT_TO_EMAIL` | Destination inbox, prefilled in the example |
| `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` | Distributed submission limits and duplicate checks |
| `NEXT_PUBLIC_SITE_URL` | Real public HTTPS origin used at build time for canonical, sharing and sitemap URLs |
| `GITHUB_TOKEN` | Optional token for the public GitHub API |

Use [the email setup and delivery checklist](docs/EMAIL.md) to connect Resend and Upstash. Send Message opens a chooser for Gmail, the default mail app or copying the message. Direct delivery appears only when the server settings are present. Submitted text goes in the plain-text message. The visitor's address is used for replies. The contact handler confirms provider acceptance only when an ID is returned. Check the actual inbox separately.

GitHub activity loads near the coding profiles section through `/api/github`. The page retains direct links when the upstream service is unavailable. LeetCode and LinkedIn use the supplied profile links. No private API or scraping is required.

## Verify changes

```powershell
npm run lint
npm test
npm run build
npm run test:e2e
```

The browser suite uses installed Chrome and starts a local production server on port 3036. Set `BASE_URL` to test another **local** instance. The contact browser tests intercept submissions and the route tests isolate external requests. The tests send no email. To inspect a production build yourself, run `npm start` and use the printed address.

To test adding a project, run `npm run dev -- --hostname 127.0.0.1 --port 3035` and then `npm run test:future` from another terminal. Keep the data file closed for editing until it finishes. This test temporarily inserts a published project, a hidden draft and two screenshots. It checks the updated site and restores the original file and media directory.

## Deploy to Vercel

1. Review personal information in the public files, especially the résumé. Check the repository for secrets. Keep `.env.local` private.
2. In VS Code, run the checks above and commit the source, public assets, docs, configuration and lockfile. Create or connect your GitHub repository and push the branch. See [the GitHub workflow](CONTENT_UPDATE_GUIDE.md#27-deploy-changes-through-github-and-vercel).
3. Import that repository into Vercel with the Next.js preset. The root is the folder containing `package.json`. Use a Node.js runtime compatible with the project and keep the server routes enabled.
4. Configure production variables, deploy and check the site on desktop and mobile. Set the exact public origin in `NEXT_PUBLIC_SITE_URL` and redeploy once the domain is assigned. Verify the canonical link, `/social-image`, `/sitemap.xml` and `/robots.txt`. The sitemap has no URL while the origin is unset.
5. Submit one genuine test enquiry and check the Resend log, the recipient’s inbox, spam and reply address. Check GitHub fallback, case studies, certificate zoom and the actual PDF download.
6. For later edits, commit the data and media together. With Vercel Git integration enabled, review a preview deployment before merging to the production branch. Verify the new production URL after each release.
