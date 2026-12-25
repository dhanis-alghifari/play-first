<div align="center">

# play-first

**Play the app first. Then build it.**

A Claude Code skill that helps beginners design an app before they write code.

[Try the demo](#try-it-in-one-minute) · [Install](#install) · [Use](#use) · [Template](templates/app-story.md) · [Bahasa Indonesia](README.id.md)

![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-27408b)
![12 stages](https://img.shields.io/badge/stages-12-1c6b3f)
![MIT license](https://img.shields.io/badge/license-MIT-8a5a00)

![Two people buy the last shirt. First there is no rule and the stock becomes minus one. Then there is a rule and one person gets the shirt.](docs/en/demo.gif)

</div>

## The problem

You have one shirt in stock. Two people pay for it. Who gets the shirt?

An AI tool can build your app quickly. But it can also make this decision for you, and you may not notice. With play-first, you see the problem first. Then you make the decision.

| Without a rule | With a rule |
| --- | --- |
| ![The stock becomes minus one after two people pay](docs/en/tanpa-aturan.png) | ![One person gets the shirt and the second person does not pay](docs/en/dengan-aturan.png) |
| Two people pay. The stock becomes -1. | One person pays. The stock becomes 0. |

## Try it in one minute

You do not need an account, a server, or Claude Code for the demo.

1. On this page, click **Code**. Then click **Download ZIP**.
2. Open the ZIP file.
3. Open `contoh/toko-baju-lengkap/play/peta.html` in your browser.
4. Click **EN** to use English, or **ID** to use Indonesian.
5. Click **Start** below **Quick start**, or click **Play** on a stage.

![A map of all the stages, with a play button on each stage](docs/en/peta.png)

> **Language:** You can change the language at all times. The game keeps your position and your decisions. The design files in the example are in Indonesian.

## Install

You need [Claude Code](https://claude.com/claude-code) and Node.js 22.20 or later.

1. Open a terminal in your project folder.
2. Run this command:

   ```sh
   npx skills add dhanis-alghifari/play-first --agent claude-code
   ```

<details>
<summary>Install the skill for all your projects</summary>

Run these commands:

```sh
git clone https://github.com/dhanis-alghifari/play-first.git
mkdir -p ~/.claude/skills
cp -R play-first/skills/play-first ~/.claude/skills/
```

</details>

## Use

1. Open Claude Code in your project folder.
2. Type `/play-first` and a short description of your app:

   ```text
   /play-first I want to make an online clothes shop. I am a beginner.
   ```

3. Answer one question at a time. If you do not know the answer, ask for a suggestion.
4. Open the game page in your browser. Claude tells you which file to open.
5. Play each incident. Then select a rule.
6. Click **Copy my decisions**.
7. Paste the text into Claude Code.

Claude writes your decisions into the design files. Then it checks the design.

**Do you want to give more details?** Copy the [app story template](templates/app-story.md) and complete it.

### Commands

| Command | Result |
| --- | --- |
| `/play-first` | Start, or continue from the last stage |
| `/play-first backend` | Go to one stage |
| `/play-first design system` | Make a design system for any app, not only a shop |
| `/play-first cek` | Check your design |

## Two paths

First, Claude asks you which path you want.

| | Quick start | Learn step by step |
| --- | --- | --- |
| For | People who want an app soon | People who want to understand all the parts |
| What you play | The five incidents with the most risk, on one page | Ten stages and all the test cases |
| Copy to the chat | One time | After each stage |
| Other decisions | Claude completes them and marks them "recommendation used" | You make them |
| Disadvantage | You do not see the reasons for the recommendations | It is much longer |

If you are not sure, start with **Quick start**. You can change the path at all times. Claude does not ask for the same decision again. The important rules are the same on the two paths. The stock never goes below zero, nobody pays two times, and the sixteen safeguards are necessary.

![Quick start: five incidents on one page](docs/en/cepat.png)

## Design system for any app

You can use this part for any app: a booking page, a work app, a class, or a small tool for yourself. You do not need the other stages.

```text
/play-first design system
```

First, you see the problem. Four screens were made on four days. You ask for green buttons, and three screens stay blue.

![Four screens of a booking app. One screen is green and three screens are left behind](docs/en/gaya.png)

1. Play the page. Then select your color, font, corners, and space.
2. Paste your decisions into the chat. A script makes the design system and a sheet with 13 components.
3. Claude adds one rule to your project: **look in the design system first, add what is missing, then build the page.**
4. A script examines the pages. It rejects a color or a size that is not in the design system.

This works with plain HTML and CSS, and with Tailwind CSS version 4. If you already have an app, a script first counts its colors and sizes. It does not change your files.

See an example that is not a shop: [a booking page for an AC service](contoh/jadwal-servis). The page is in Indonesian, and it does not send real bookings.

## How it works

```mermaid
flowchart LR
  A[Tell your story] --> B[Play the incident]
  B --> C[Select a rule]
  C --> D[Learn the term]
  D --> E[Explain it in your words]
  E --> F[Check the design]
  F -->|Next stage| A
```

The checker plays each incident two times:

- **Without the rule**, the incident must fail.
- **With the rule**, the incident must pass.

The checker also compares the design files. For example, each requirement must have a page and a test. If something is missing, the checker rejects the design and gives the reason.

## Three tests for each requirement

Before you build, each requirement gets three cases. In "Learn step by step", you play all of them. In "Quick start", Claude writes them and must make them into tests when it builds the app. This includes the requirements about speed, security, and backups.

| Case | What it proves | Example: "exchange in 7 days or less" |
| --- | --- | --- |
| Positive | The normal path works | Day 3. The shop accepts the request. |
| Negative | The shop refuses what is not permitted | Day 10. The shop refuses and gives the reason. |
| Edge | The limit is correct | Exactly day 7. The shop accepts the request. |

![The coverage board. Each requirement has a positive, a negative, and an edge case](docs/en/uji.png)

The clothes shop example has 36 requirements and 108 cases. You can play all of them. The checker rejects the design if a requirement does not have all three cases, or if you did not play them. If you change a case, you play only that case again.

## From design to a real app

The design is not the end. When you agree to build, each case becomes a test for the real app. The test has the same number as the case. A script then compares the test results with your design. It shows what passed, what is only partly tested, and what has no test.

The cake shop is now a [real app](contoh/toko-kue/backend) with pages, a backend, and a PostgreSQL database.

![Three pages of the cake shop on a phone: the cakes with the delivery dates, the cart, and a paid order](docs/toko-kue.png)

The tests open the pages in a browser and click the buttons. In one test, 100 customers pay at the same time for a day with 20 places. The backend asks exactly 20 of them for money.

| Result for the cake shop | Passed | Partly tested | Not tested |
| --- | --- | --- | --- |
| 69 cases | 63 | 4 | 2 |
| 5 incidents | 5 | 0 | 0 |
| 16 safeguards | 13 | 3 | 0 |

The pages get all their colors and sizes from the [design system](contoh/toko-kue/rancangan/design-system.md). If you change one color in one file, the full shop changes. A script finds colors that are not in the design system. It also finds text that is difficult to read.

The two cases that are not tested need real people. The [full result](contoh/toko-kue/rancangan/hasil-uji.md) and the pages are in Indonesian. The payments and the email are for practice only.

## The stages

Start with the requirements. Claude suggests which cards you need now, but you can also sort them yourself. Then you see why "fast" and "secure" need a measure. The design uses only the requirements that you accept.

| Stage | What you play | What you learn |
| --- | --- | --- |
| 1. Requirements | One day in the shop, then you sort the requirement cards | What the app must do, and how well |
| 2. Screens | Shopping in two different shops, then a check of your own pages | Pages, the shopping flow, and pages that are empty or do not load |
| 3. Design system | One color change, then the states of each component | Colors, type, and components |
| 4. Database | Last item and double payment, then a receipt that you take apart | What to record, how records connect, and how to keep them correct |
| 5. Backend and security | A person who tries to break your shop, then who can do what | Access, passwords, and false payment messages |
| 6. Frontend | A cart that disappears, then you connect the pages to the backend | What the screen remembers, and how the screen tells the truth |
| 7. System design | A busy sale day | How to keep the app stable |
| 8. Tech stack | Three options during the same year | How to select technology |
| 9. Code and AI rules | One change to the delivery fee | Folder structure and safe work with AI |
| 10. Infrastructure | A bad launch day | Releases, backups, and monitoring |

Use these two stages only if you need them:

| Stage | What you play | What you learn |
| --- | --- | --- |
| 11. Operations | Three people use one account | Staff roles, stock records, and proof of work |
| 12. AI assistant | A customer asks the AI for a large discount | What the AI can do, and what a person must approve |

## Design the database and the backend

You do not need to know SQL. You start with one receipt. You put each piece of text into the correct record: customer, item, order, or order lines. Then you see the record map of your shop. Click a requirement to see the records that it uses.

![The record map. The marked boxes are the records for an order and a payment](docs/en/catatan.png)

For the backend, you decide who can open each door. Then everyone tries the door. If the door is too open, you see the result immediately.

![A door that is too open. A different customer can open the order of Ani](docs/en/izin.png)

## Connect the frontend

The frontend is the part that people see and click. First, you decide where to keep each thing: on the screen, on the customer's phone, or in the backend. Then you play six incidents. For example, the screen says "Cancelled", but the backend refused.

![The screen says cancelled, but the backend says paid](docs/en/frontend.png)

At the end, you see each page and the backend doors that it uses. The checker rejects a page that uses a door that does not exist.

## The design stages

The screens come from your requirements. Each requirement that you mark as "Must have now" gets a place on a page. You then see each page in four states: with content, empty, loading, and failed.

![The gallery. Seven pages come from the requirements of the shop](docs/en/galeri.png)

After that, you play seven small incidents with buttons, fields, and cards. For example, a customer clicks **Pay** and nothing happens. You select what the customer must see.

### Test the design with people

You know where each button is, because you made the shop. A new customer does not. For this reason, the skill makes a small shop that people can click.

![An example of a test result with made-up data. Three of five people bought an item without help](docs/en/orang.png)

1. Give the screen to a person who never saw your shop. Do not help.
2. The person looks at one page for 5 seconds, does four tasks, and tells you what three texts mean.
3. The page records each success, the time, and each wrong press. It does not record names, and it sends no data.
4. If less than 4 of 5 new people can buy an item, you select an improvement. The shop changes, and you test again.

This test can wait until you find five people. Until then, the design shows "not tested".

### Figma

Figma is optional. If you use it, the skill does these tasks:

- It prepares a file for the Figma variable import. [FigCraft](https://github.com/DivikWu/figcraft) can read the original file.
- It compares the export from Figma with your design file, and shows each difference.
- It asks you which changes to keep. It does not change your design file without your approval.

## What you get

| File | Contents |
| --- | --- |
| `SPEC.md` | Requirements, your decisions, and tests |
| `PLAN.md` | Database design and build order |
| `schema.sql` | Database structure |
| `rancangan/` | Design files for each stage, and the test results of the real app |
| `CLAUDE.md` | Rules for the AI that builds the app |
| `BELAJAR.md` | The terms that you learned, in your words |
| `play/` | Games that you can play again |

See these shop examples: a [clothes shop](contoh/toko-baju-lengkap) with all the stages, and a [cake shop](contoh/toko-kue) from **Quick start**. The cake shop makes 20 orders a day at most, and each order must arrive one day before.

## Safety

- The full design must include 16 security controls. Each control must have a test.
- The skill starts only when you call it.
- Claude must ask before it commits code, releases the app, or installs a package.
- The skill does not read `.env` files. Do not paste secret keys into the chat.
- An AI assistant in your design cannot move money.

## Limits

- The ready-made games are about shops, but the design system page is for all types of app. The shop can have stock, or it can make each product after the order. For a different business, Claude writes new incidents from your story. This function is less mature.
- The checker and the 108 cases examine the design. They do not examine the completed app. Claude must write the same cases as tests for the real app. The result script reads the names of the tests. It cannot know if a test is good.
- A complete design does not make an app secure. Before you accept real payments, ask a security expert to examine the app.
- The design test uses an example shop on one screen. It shows where people are confused. It does not measure the speed or the errors of the real app.
- The gallery shows simple drawings. It is not a finished visual design.
- The Figma steps need a Figma account. The variable import needs a paid or Education plan. We tested the file formats, but not the full procedure in the Figma app.

## Contribute

- To report a problem, use the [problem report](https://github.com/dhanis-alghifari/play-first/issues/new?template=problem-report.md).
- To suggest an incident, use the [incident idea](https://github.com/dhanis-alghifari/play-first/issues/new?template=incident-idea.md).

Before you send a change, run these commands:

```sh
node --test
node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap
```

If you change the cake shop app, install PostgreSQL. Then run `npm ci` and `npm run tes` in `contoh/toko-kue/backend`.

## Credits

Dhanis Al Ghifari made this skill with Claude Code.

License: [MIT](LICENSE)
