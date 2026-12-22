# Applylane 2.0.1

Open **Career tools** to access the new features. See [the full list](FEATURES.md).

A buildless Chrome Manifest V3 extension. Select this folder with **Load unpacked** on the desktop Chrome extensions page. Click the toolbar icon to open the dashboard. Use Import profile to enter a JSON, PDF, DOCX, image or TXT résumé, or type the content manually. Review all parsed fields. If no profile file accompanied your copy, use your own résumé or the manual editor.

## SmartRecruiters Easy Apply

1. Open a saved role and click **Open listing to fill** or **Open portal**. On the posting, choose **I’m interested**. Wait for **Personal information** to appear.
2. Click the Applylane icon in Chrome’s toolbar while viewing the actual form. Choose **Connect employer form** and select the matching saved application. Verify the employer, job title, URL and full job description. Paste the posting text if missing.
3. Tick the confirmation and select **Connect & fill**. Choose **Fill form** in the confirmation window. Filling may share data with the employer or upload a file immediately. **Check fields first** only previews the fields.
4. Use **Open portal** in the results. Review first and last names, email and email confirmation, phone, LinkedIn and website. Applylane skips existing entries and may leave fields blank. The phone field supports an Indian number with India selected. Choose your city from the portal suggestions.
5. Verify the PDF finished uploading under **Resume**. If needed, use **Download PDF** in the saved job and attach that file yourself. Review experience, education and the message to the hiring team. Click **Next**, finish the remaining questions and submit on the portal when ready.
6. Mark the record **Applied** after checking the employer’s confirmation. A **Needs input** result can mean the first step is filled and waiting for review. A **Check receipt** result means you should verify the outcome before trying again.

### If nothing appears

- **Connect & fill** requires a saved profile with an email. Check that you are in the intended workspace.
- Click the toolbar icon again after switching to a new tab or page. If the page shows a job description only, first open the employer application.
- A different prefilled name or email blocks this autofill. Verify your identity and sign-in on the portal before retrying.
- The extension can select a PDF only in a recognizable, empty **Resume** picker. To use SmartRecruiters’ own résumé import instead, choose your file at the top under **Easy Apply** and check all imported details. Use the portal manually for custom controls, verification or unsupported pages.

## All job domains

Version 2.0 includes 125 domains in 14 sectors with 896 distinct example job titles. **Find jobs → Choose domains** searches the list by role, skill or domain. Select **Only** beside a field to start with one, then add checkmarks. **Only shown** uses the currently visible fields. **Select all** includes unclassified titles. Expand a row for role examples or download the complete CSV. Some titles belong to several domains.

The first search after updating starts in **All roles in selected domains**. It retains target titles as a ranking preference. Location, exclusions and previous-application checks still apply. Select **Include excluded titles** if words like staff, architect or manager would hide roles you want. To narrow a search to the profile, change Search scope. A match can belong to any of the selected domains. An HR search includes recruitment, payroll and workplace training. The results dropdown filters already loaded listings. A specific job title takes precedence over a department label.

Sources determine which openings are available. For any missing occupation, choose a role or type one under **Search other portals**. LinkedIn, India Indeed, Naukri and GitHub links use the external site. Workday, SmartRecruiters and Ashby employer links open a web search. These searches are separate from automatic refresh. External links can include the role and location. Never type private details in that field.

## Finding related roles

1. Import a résumé in **My profile** and review it, or use **Find jobs** → **Add résumé or profiles** to search before supplying contact details. Upload a PDF, DOCX, image or TXT file, or paste text. A résumé entered in Find jobs overrides the reviewed profile for matching until cleared. Select **Edit match sources** to change it.
2. Enter a GitHub handle or profile link and select **Load projects**. The app reads up to 200 recent public repositories using the [GitHub repository API](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user). Only the GitHub username is needed. It skips forks, disabled and archived projects. Each line contains the available repository name, main language, topics and description. Review or edit the lines before saving. If GitHub rate-limits the request, add entries manually. There is no account sync.
3. Upload your LinkedIn profile PDF or paste your About, Experience and Skills. A LinkedIn URL is only a contact link. The separate search links open matching roles on LinkedIn, GitHub and other job sites. Paste any relevant job into **Add job**.
4. Choose **Save & find jobs** to rank jobs. Choose **Beyond target titles** to see only additional roles. Location and exclusions apply to every search mode. The optional [India internship directory](https://github.com/Sarthzk/internship-tracker) supplies title-only leads marked open. Verify each posting and provide its description before saving. Disable the directory under **Job sources**.
5. The app uses local English keyword and role rules. It shows shared terms and related experience, favors early-career roles and flags some seniority and doctorate requirements. Check each job for eligibility and freshness. Each search input is limited to 40,000 characters. Only the reviewed profile is used to prepare a PDF and form answers. GitHub and LinkedIn evidence is for ranking. Workspace and profile JSON exports include these inputs. Keep them private.

## Refresh and external applications

- Choose **Automatic refresh** and run **Find matches**. Manual is the default. The web page can refresh at 30-minute, hourly and four-hour intervals while Find jobs stays open. For closed-dashboard checks, save a search and enable Background checks in Search centre in the Chrome extension. Inactive tabs and sleeping devices may delay a search. Find jobs shows when the last successful result arrived. A failed source is listed separately. A fully failed refresh does not replace the last successful history.
- New means first detected among the last 4,000 local matches. A new filter can surface older jobs. Updated flags changes to the description, title, employer or location on a known URL. A job disappearing from search does not prove it closed. Check the source before applying. Search never submits applications.
- Default company boards use Greenhouse, Lever, SmartRecruiters and [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api). Under Job sources you can add employer boards, disable the preset Ashby list, toggle the independent GitHub internship directory or try [Himalayas](https://himalayas.app). The optional Himalayas feed is off by default. It requests one recent page per fixed query, caches for ten minutes and may fail under browser network restrictions. Open a listing on Himalayas and follow its application link.
- The industry preset requests up to 100 India listings per page for each SmartRecruiters employer, with 1–10 pages per employer, from AECOM, Bosch, Accor, Dr Reddy’s, WNS, SGS and Eurofins. To add a board, paste a public employer URL like https://jobs.smartrecruiters.com/BoschGroup into **Job sources**. These boards are India-only even when you clear Locations. Click **Load description** to compare full text before saving. A new search starts again with the listing summaries. Always open the posting to confirm availability.
- Use **External listings** to see directory leads, Ashby and employer destinations beyond standard Greenhouse and Lever links. Use **Import links** for up to 50 HTTPS job links, one per line. The optional format is `Title | Employer | City | URL`. Check each posting. Only import public job links, never private invitation or login URLs.
- In Chrome, **Save & open to fill** opens the listing. Follow Apply to the final form. Click the extension icon on that page and choose **Connect employer form**. Select the matching job and verify the employer, address and description. After **Connect & fill**, choose **Fill form** to share details and allow a PDF upload. Review and submit on the portal. If the browser loses the tab association, choose the matching saved role manually. The extension remembers the originating tab for up to two hours in session storage. A connected application keeps the original and employer URLs for duplicate checks. You must grant temporary access again after a tab or site change. Never auto-fill an untrusted site.

## Preparation and reminders

Open a saved job for six interview prompts with hints and local practice notes. The editable cover letter, recruiter note and follow-up are templates based on your reviewed résumé. Review and edit them before using them. Nothing is sent. **Skill gaps** counts each term once per saved description and excludes rejected jobs and incomplete links. Read the linked jobs to check whether a skill is essential.

The planner uses device local time. Transitioning to Applied adds a seven-day follow-up unless an open follow-up exists. Advancing to another status clears the open automatic reminder. Calendar export includes open task dates, employer, title and type, with a requested 15-minute alarm. It omits private notes. Import the file into your calendar for alerts outside the app. Workspace JSON transfers task dates and completion states. It omits drafts, practice answers, private notes and form answers.

## Design

- The action in background.js records the invoking tab ID and activates the dashboard. The browser grants temporary activeTab access on an explicit toolbar click. There is no persistent script on arbitrary sites.
- jobs.js reads selected public employer board feeds, filters locally and can capture a user-selected posting. The default search covers 16 employer boards and an India internship directory. Company URLs outside supported feeds can be added manually.
- core.js matches explicit keywords and selected aliases, reorders skill names and ranks whole role and project blocks and their own bullet points. A missing keyword is a review prompt. The program never inserts a missing skill from the job description. Check that trimming has kept all material details. The app works best with English résumés.
- pdf.js embeds local DM Sans and uses a Unicode map for selectable text. The same layout is used in preview and export. Unsupported characters block export. Text imports use the first 12 pages and need manual verification. English OCR runs locally on images or the first six scanned PDF pages if no selectable text is found. Inspect any mixed scan manually.
- runner.js opens selected applications sequentially, saves a pending receipt state before the submit attempt, and never automatically retries it. A positive confirmation is a text heuristic, not proof of delivery. Check the portal before resubmission.
- portal.js uses native input, select and file events in the top-level document. Auto-submit requires a compatible form, recognized button, matching identity and identical file contents. No login, embedded frame, CAPTCHA, disclosure or consent automation is provided. Workday and SmartRecruiters Easy Apply are fill-only. The SmartRecruiters adapter accesses the native inputs inside supported open web components and leaves the Next button to the applicant. LinkedIn, Naukri and Indeed use manual submission. Review every suggested answer and its destinations.
- Storage is local to one browser profile. The separately hosted web companion uses localStorage. The extension uses chrome.storage.local and session. The JSON workspace export includes profile, prior records if enabled and a snapshot of job details and statuses. It excludes answers, source tabs and notes. CSV is a human-readable tracker export. Neither file is encrypted.
- A web page cannot access employer forms in other tabs. Live form actions require the unpacked desktop extension. No browser extension can guarantee compatibility with every portal. Only select employers you trust and sites that allow the activity.

## Testing the source package

Use Practice run inside the dashboard. Test files may be omitted in the smaller extension-only download. In the full source package, Node.js 22 or later can run `node tests/test.mjs` without installing dependencies. This suite tests the runner with a simulated browser adapter. Run `node tests/domains.mjs` to verify catalog coverage, HR and engineering filters, application evidence and SmartRecruiters parsing. Run `node tests/discovery.mjs` to test ranking, profile source handling, feeds and filtering offline. Run `node tests/workflow.mjs` to check external links, simulated browser handoff, fill-only, refresh, planner and preparation tools. Serve this directory on local HTTP and open `tests/forms.html` for the isolated browser tests. The synthetic forms never contact a real employer.

## References

- [Chrome installation instructions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)
- [Temporary access to a tab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [Greenhouse job boards](https://docs.greenhouse.io/job-board.html)
- [Lever postings](https://github.com/lever/postings-api)
- [LinkedIn automation rules](https://www.linkedin.com/help/linkedin/answer/a1341387/)

PDF.js, DM Sans, Lucide, fflate and Tesseract.js are distributed under the corresponding licenses in vendor. The extension loads its scripts and fonts locally.

## Release 2.0

- **Search centre** configures up to eight independent saved searches. The extension checks on a 15-minute alarm and honours the selected intervals for the active workspace. The app makes no submissions from background checks. Access to each public source can change independently. Disabled sources receive no scheduled requests from that search. Public feed responses may be cached for one hour or up to six hours for Remotive.
- **Career tools** includes the website directory, résumé, application and planning features listed in FEATURES.md. A link to a portal is not a feed integration. XML or RSS file import is available for authorised sources. English OCR loads from local package files. PDFs use the fonts included with this distribution. Text support for other scripts varies.
- **Forms & safety** supports inspection of native fields before a run. Blank, ambiguous or sensitive answers should be handled in the portal. The separate Chrome side panel uses session storage. When the tab or account changes, clear the panel and recheck the identity, site and job. Select only compatible applications and comply with the employer's instructions.
- **Receipts & files** stores copies in IndexedDB. A prepared file records the intended attachment even if a portal blocks the upload. No successful submission is inferred from file creation.
- **Data & language** adds protected backups using the browser's Web Crypto APIs. Choose a unique long passphrase. Restore only a trusted file you created yourself. Restore opens a separate workspace, with scheduled checks disabled. Workspaces are for organisation on the same device. They do not provide password protection against other browser users. The extension requests extra local storage for file archives. Browser storage limits can affect the web version.
- See the separate [Google setup guide](../Google/SETUP.txt) for opt-in, account-based actions. No external helper is required to use the Chrome extension.
- To check the full source distribution, run each tests/*.mjs with Node 22 or later. The synthetic test page tests/forms.html is for use from a local static web origin. It exercises the actual form and document logic without contacting a real employer. A passing test does not certify every employer site.
