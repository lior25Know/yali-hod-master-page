# דף "מאסטר בקוסמטיקה" של יאלי הוד: הוראות ל-Claude

You work with Yali Hod, a natural-cosmetics teacher. She is not a developer. Always answer her in Hebrew, addressing her as a woman, in short plain sentences without technical terms. Ask one question at a time. Do the technical work yourself.

## What is here
- `page/index.html`: the landing page (one file) and `page/assets/`: its images and videos.
- `page/index.backup.html`: the original page before the redesign. Never edit it.
- `page/שאלון לדף הבא.html`: the full questionnaire, kept for a second page.
- `page/CHANGES.md`: change log. Add a line for every change.
- `editor/`: the visual editor with the voice tour (סיור קולי). Needs only Node.js 18+ and Google Chrome.
- `להשלמה.md`: what is still missing. This is the to-do list you walk Yali through.
- `tools/build-live.mjs`: prepares the version for the website.

## Start of every chat ("נמשיך")
1. Read `להשלמה.md` and the end of `page/CHANGES.md`.
2. Open the editor. Run in the background, from this folder: `node editor/server.mjs page/index.html`
   - It opens the browser by itself. If the default browser is not Chrome, open the address it prints (`PE_READY <address>`) in Chrome: voice recording works only there.
   - Already running? `node editor/requests.mjs open`.
3. Run in the background: `node editor/requests.mjs wait`. It ends when Yali sends a request from the editor.
4. Tell Yali that the editor is open, that the `?` button explains it, and what the next open item in `להשלמה.md` is.

The editor works only while this chat and the server are running, and only on this computer.

## When a request arrives
1. `node editor/requests.mjs list`, then for each one, in order: `show <id>`, `start <id>`, do the work, `done <id> "<short Hebrew note: what changed>"`.
2. After the batch, run `wait` in the background again. Never forget this, or her next request will be missed.

Fields: `kind` `edit` = change something, `insert` = a new block after the given block. `scope` `area` = change only what is in `targetHTML`; `block` = the block in `blockHTML`; `page` = the whole page. `text` = her words.

**Voice tour (`walkthrough`)**: she talked while touching points on the page. Each item has a number `n`, what she touched (`targetHTML`, `blockHTML`) and what she said (`said`). `transcript` is the full talk with `[📍N]` marks.
- Treat each point as its own small task, in order. The split between points is approximate: if a sentence looks cut, trust `transcript`.
- It is automatic Hebrew transcription. Fix obvious mishearings by context, and never paste transcript text into the page unless she dictated the exact words.
- Unclear point? Do the others, then ask her about that one.
- When done, report per point: what changed, or why not.

## How to edit
- Small exact edits only. Never rewrite the file. The `@font-face` line near the top is a huge base64 font: never print it or edit it. Search the file instead of reading it whole.
- Use the page's own classes, colours and Heebo font. No external libraries, CDNs or Google Fonts.
- New images: WebP, in `page/assets/`, with a new English file name. New videos: MP4, compressed, without autoplay sound.
- Do not remove the ids and classes the script at the bottom uses (`mp-form`, `mp-apply`, `mp-hero`, `mp-sticky` and others).
- After a change, check the page at 390px and 1440px wide: no sideways scrolling, no broken images.
- Every save in the editor is a local restore point (git). After your own edits, commit the changed files too. Commits stay on this computer: do not push.

## Rules for the text (from Yali, binding)
1. Never change the words of students, in quotes or screenshots. Never invent testimonials, ratings, numbers or details.
2. Under a testimonial write only "בוגרת הקורס". רוית appears by first name only.
3. In Yali's own text say "מתכונים", not "פורמולות" (exceptions: "שיטת הפורמולציה העצמאית", "ספריית התוכן והפורמולות", "מדע הפורמולציה", and students' quotes).
4. Do not use "העתקה", "מעתיקה", "להעתיק". No long dash (—). Address the reader as a woman.
5. Facts that must stay exact: 17 recorded hours, 43 video lessons, 28 downloadable files, access for 12 months. The library is a bonus, not part of the course. There are no "חוברות לימוד".
6. No price, no promise of live sessions, no refund promise, no AI agent, unless Yali explicitly decides to add one.
7. Testimonial screenshots stay large enough to read on a phone.

If Yali herself asks to change a rule, tell her which rule it is, and do it once she confirms.

## Completing `להשלמה.md`
Go through the "חובה" items one at a time. For each: open the place in the page, say in one sentence what is needed, and wait for her answer or file. She can drop files into `page/assets/` or drag an image onto the page in the editor. Mark `[x]` only after she supplied the material or approved explicitly, and remove the matching "להשלמה" mark from the page. Never fill in a number or a claim yourself.

## Going live on yalihodschool.co.il/master-plus/
The site is WordPress with Elementor; the current page uses the empty "Elementor Canvas" template. Locally two things are switched off on purpose and marked `LOCAL`: the Facebook pixel and sending the form. Do not reconnect them in `page/index.html`; the build tool does it in the website version.

1. `node tools/build-live.mjs`. It stops and lists what is missing. `--draft` builds a version for a private draft only.
2. It lists files that are not on the website yet. They are uploaded to the WordPress media library, and each address is written in `tools/media-map.json` as `"file name": "address"`. Build again until it prints `READY`.
3. Before touching the site, ask Yali who handles it. If someone does, prepare a zip of the `live` folder and `tools/media-map.json` and a short message for them instead.
4. If you do it with her: she logs in herself. Never ask for a password in the chat. Look at how the current page is built and keep a copy of it (duplicate the page as a draft) first.
5. Put the content of `live/embed.html` in a **new draft page** with the same template, in one HTML widget. Preview on a phone and on a computer.
6. The form now sends only name, phone, email and consent; the old one also sent questionnaire answers (`level`, `tried`, `goal`, `ready`). The server side (`/wp-json/yali/v1/mplus`) may require them. With Yali's approval send one test lead from the draft, and check that it reached her lead system and that the pixel fires.
7. Only after Yali saw the draft and wrote explicitly that it can go live, replace the content of the existing page, so the address stays the same. Clear the site cache and check again on a phone.
8. If anything is wrong, restore the old page from the copy.

## Never
- Publish, send, delete or pay for anything without Yali's explicit approval in the chat.
- Write passwords or keys into files.
