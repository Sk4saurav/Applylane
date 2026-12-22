# Applylane

A Chrome extension for finding jobs, tailoring a résumé and keeping track of applications. You choose the openings. Applylane can fill compatible employer forms, pause for unanswered questions and submit a selected application after you confirm the run.

**Desktop Chrome 125+** · **No build step** · **No paid API key** · **Version 2.0.1**

[Feature guide](Applylane/FEATURES.md) · [Job domains](Applylane_Job_Domains.csv) · [Detailed usage](Applylane/README.md) · [Optional Google tools](Google/SETUP.txt)

## Update to 2.0.1

This update fixes field detection on SmartRecruiters Easy Apply forms such as Eurofins. When an application pauses, **Review needed** shows the reason and provides a link back to the employer tab. See [how to fill a SmartRecruiters form](Applylane/README.md#smartrecruiters-easy-apply).

1. In **Career tools → Data & language**, select **Encrypt and export**. Save the backup and passphrase privately, then close the Applylane dashboard.
2. [Download the current ZIP](https://github.com/Sk4saurav/Applylane/archive/refs/heads/main.zip) and extract it. Copy the contents of the inner `Applylane` folder into your existing extension folder, replacing matching files. If you cloned the repository, pull the latest changes instead.
3. Keep the extension installed. At `chrome://extensions`, click **Reload** on Applylane and verify its version. Click the toolbar icon on the actual application form to reconnect it.

## Install from GitHub

1. On this repository's main page, choose **Code → Download ZIP**.
2. Extract the ZIP into a folder you plan to keep. You can also clone the repository using GitHub Desktop.
3. In desktop Chrome, enter `chrome://extensions` in the address bar.
4. Turn on **Developer mode** and select **Load unpacked**.
5. Select the **inner `Applylane` folder** containing [manifest.json](Applylane/manifest.json). If Chrome says the manifest is missing, go one folder deeper.
6. Pin Applylane from Chrome's Extensions menu. Click the icon to open the dashboard.

You can use the extension directly from the extracted files. Git, Node.js and the Google helpers are optional. Internet access is needed to fetch job listings, load public GitHub projects and visit employer portals.

## Try it before applying

Choose **Practice run** on the dashboard. It uses a fictional applicant and a simulated employer form. Follow the prompts to see how missing answers pause a form. No real employer is contacted in this exercise.

## Find and apply for a job

1. **Create a profile.** Go to **My profile → Import profile** and choose a PDF, DOCX, TXT, résumé image or exported Applylane profile. You can enter the details manually. Review contact information, dates, education and experience before saving. Check scanned English text carefully.
2. **Improve matches.** Under **Find jobs → Edit match sources**, enter a GitHub username and select **Load projects**. Paste relevant LinkedIn experience or upload a profile PDF. A LinkedIn URL alone provides a contact link. Add verified evidence to the reviewed résumé yourself.
3. **Search.** Choose domains, location and filters, then select **Find matches**. For example, use `India` and `SOC Analyst, NOC Engineer, Network Engineer` with **Target titles and related roles**. For other careers, choose the relevant domain and review the initial title exclusions.
4. **Save the job.** Check the employer, work location, eligibility, pay and closing date. Load the full job description if the listing has only a summary. You can also choose **Add job** or **Import links**.
5. **Review the résumé.** Open a saved job and choose **Résumé studio**. Select the version and layout, compare the evidence, check the PDF text and review the final document. Matching uses local rules. A shared keyword alone does not prove proficiency.
6. **Connect the form.** If the listing redirects elsewhere, follow **Apply** to the employer's actual application page. Click the Applylane extension icon there, choose **Connect employer form** and confirm the matching saved job. Check the destination before sharing any information.
7. **Choose how to apply.** Review **Forms & safety** and select **Check fields first** on the confirmation screen where available. Choose the mode below that suits the application.
8. **Check the result.** If you see **Check receipt**, verify the employer's confirmation page or email before any retry. A prepared PDF or a filled form alone does not establish submission.

| Mode | What happens |
| --- | --- |
| **Practice run** | Uses sample data in an isolated demonstration. |
| **Check fields first** | Inspects recognised fields and shows missing questions without entering answers. |
| **Fill only** | Shares profile values and may upload a résumé. You review and submit on the portal. |
| **Auto-apply** | After confirmation, attempts submission on selected compatible forms. Incomplete jobs pause while other selected jobs may continue. |

Use automation only where the employer and portal permit it. Handle sign-in, verification, consent and sensitive declarations yourself. Repeated employment sections, complex controls and embedded forms may need manual entry.

## Which job websites work?

The [website directory](Applylane/FEATURES.md#website-directory) covers 60 destinations. The [catalogue](Applylane_Job_Domains.csv) has 125 domains and 896 example titles. These numbers describe search coverage, not live vacancy counts.

| Source | How to use it |
| --- | --- |
| Greenhouse, Lever and Ashby | Add supported employer boards under **Job sources**. Compatible hosted applications can open directly. |
| [SmartRecruiters Easy Apply](Applylane/README.md#smartrecruiters-easy-apply) | Choose **I’m interested** on the posting. On the form, click the Applylane icon and choose **Connect employer form → Connect & fill → Fill form**. Check the résumé upload, select your city and finish the remaining steps yourself. |
| Recruitee | Search supported employer feeds. Load the description and connect the final employer form as needed. |
| LinkedIn, Indeed and Naukri | Use external searches and apply manually on those platforms. A separate employer form may support filling. |
| Workday | Sign in, connect each relevant step and use assisted filling. Review and submit manually. |
| Other portals | Open **Career tools → 60 websites**. Save links, paste descriptions or import an authorised XML or RSS file. |

## Keep searches up to date

Run a search, open **Career tools → Search centre**, name it and save its filters. Choose manual, 30-minute, hourly or four-hour checks. Enable **Background checks** for timed searches in Chrome and configure optional notifications and quiet hours. Chrome must be able to run. Sleeping devices and source limits can delay updates.

**Scheduled searches never submit applications.** Review the shortlist and choose jobs yourself.

## Track, prepare and follow up

- **Application board** and **Analytics** organise saved jobs and compare outcomes by role, source and résumé version.
- **Planner** and **Dates & drives** track deadlines, interviews, referrals, job fairs and reminders. Export a calendar file if desired.
- **Mock interviews**, **STAR stories** and **Skill gaps** help you practise with the selected job description.
- **Outreach** prepares messages for review. [Google helpers](Google/SETUP.txt) are optional and require separate account authorisation. The draft helper does not send email.
- **Offer comparison** compares recurring pay, one-time amounts and monthly expenses in INR.

## Data, permissions and upgrades

The extension stores your records locally in your Chrome profile. It uses access to listed hosts for job feeds and supported forms, temporary access to selected tabs for other employer pages, local storage for records and files, and optional workflows using alarms, notifications and the side panel.

- **Keep personal files out of Git.** Résumés, profile exports, screenshots, draft messages and application history belong outside the repository. Standard exports and local browser records can contain unencrypted personal data.
- **Back up before upgrading.** Open **Career tools → Data & language** to export a protected backup. Keep the passphrase somewhere safe. Restoring creates a separate workspace. Separate workspaces on a shared Chrome profile are not a security boundary.
- **Update in place.** Close the dashboard, update the checkout or replace the extension files in the same folder, then choose **Reload** on `chrome://extensions`. Keep the original Chrome profile and verify your records. Removing the extension may erase local data.
- **Optional web use.** The dashboard can also run from a local web server. The web page and extension have separate storage. Cross-tab filling and background checks require the installed extension.

## Development and tests

The extension code, bundled fonts, PDF libraries, OCR assets, attribution files and synthetic tests are in [Applylane/](Applylane/). The [Google/](Google/) folder is a separate optional integration.

For the offline test suites, use Node.js 22 or later from the repository root. No package installation is required.

```sh
node --test Applylane/tests/*.mjs
```

For a browser check with Python installed, run the following from the repository root and visit [the synthetic test page](http://127.0.0.1:8000/tests/forms.html). Stop the local server with Ctrl+C.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory Applylane
```

The tests cover simulated submissions and local documents. Employer websites change, so review each live form before using automation.

