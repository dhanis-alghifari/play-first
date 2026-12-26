# The full guide

[Back to the README](../../README.md) · [Bahasa Indonesia](../id/panduan.md)

You do not need this page to start. Read it when you want to know more about one part.

- [Other ways to install and start](#other-ways-to-install-and-start)
- [Two paths](#two-paths)
- [Apps that are not shops](#apps-that-are-not-shops)
- [How it works](#how-it-works)
- [The stages](#the-stages)
- [Design the database and the backend](#design-the-database-and-the-backend)
- [Connect the frontend](#connect-the-frontend)
- [The design stages](#the-design-stages)
- [Design system for any app](#design-system-for-any-app)
- [Three tests for each requirement](#three-tests-for-each-requirement)
- [From design to a real app](#from-design-to-a-real-app)
- [What you get](#what-you-get)
- [Safety](#safety)
- [All the limits](#all-the-limits)
- [Change the skill](#change-the-skill)

## Other ways to install and start

To use the skill in all your projects, run these commands:

```sh
git clone https://github.com/dhanis-alghifari/play-first.git
mkdir -p ~/.claude/skills
cp -R play-first/skills/play-first ~/.claude/skills/
```

To give more details at the start, copy the [app story template](../../templates/app-story.md) and complete it.

To see all the stages in one place, open `contoh/toko-baju-lengkap/play/peta.html`. You can change the language at all times. The design files in the example are in Indonesian.

![The map. Quick start is first, and all the stages are below it](peta.png)

## Two paths

`/play-first` starts with **Quick start**. If you want to make all the decisions yourself, type `/play-first I want to learn step by step`. To play only one stage, type its name, for example `/play-first database`.

| | Quick start | Learn step by step |
| --- | --- | --- |
| For | People who want an app soon | People who want to understand all the parts |
| What you play | The five incidents with the most risk, on one page | Ten stages and all the test cases |
| Copy to the chat | One time | After each stage |
| Other decisions | Claude completes them and marks them "recommendation used" | You make them |
| Disadvantage | You do not see the reasons for the recommendations | It is much longer |

You can change the path at all times. Claude does not ask for the same decision again. The important rules are the same on the two paths. The stock never goes below zero, nobody pays two times, and the sixteen safeguards are necessary.

![Quick start: five incidents on one page](cepat.png)

## Apps that are not shops

You use the same command and the same path. The difference is the story. Claude asks who uses the app and which incident you fear the most. Your answer becomes the first incidents on the page.

![A library app. A member takes 4 books, but the limit is 3](aplikasi.png)

Claude selects one of these seven types for each story:

| Type | Example |
| --- | --- |
| Two people take one thing | Two patients have the same time with one doctor |
| One thing occurs two times | One book loan becomes two |
| Too many | A staff member asks for more leave than they have |
| A step is skipped | A technician marks the work as done without a photo |
| A change has no history | A grade changes, and nobody knows why |
| The wrong person can look | A student reads the report of another student |
| A failure that nobody sees | A reminder is not sent |

Claude writes only the sentences. The skill already contains the action of each type, and the checker plays it with and without the rule.

The skill also does not ask about things that your app does not have. An app without payments has no payment incident. An app for one person has no password incident. If the design later contains payments, the checker rejects it until you correct the story.

To learn more, ask for the database or the backend of your app. Then you play up to 16 incidents. The twelve stages below are only for shops.

See the [AC service example](../../contoh/jadwal-servis): 12 requirements, 36 cases, and 12 measured queries. It is a design with one sample page. Nobody built the app yet.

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

| Without a rule | With a rule |
| --- | --- |
| ![The stock becomes minus one after two people pay](tanpa-aturan.png) | ![One person gets the shirt and the second person does not pay](dengan-aturan.png) |
| Two people pay. The stock becomes -1. | One person pays. The stock becomes 0. |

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

![The record map. The marked boxes are the records for an order and a payment](catatan.png)

For the backend, you decide who can open each door. Then everyone tries the door. If the door is too open, you see the result immediately.

![A door that is too open. A different customer can open the order of Ani](izin.png)

## Connect the frontend

The frontend is the part that people see and click. First, you decide where to keep each thing: on the screen, on the customer's phone, or in the backend. Then you play six incidents. For example, the screen says "Cancelled", but the backend refused.

![The screen says cancelled, but the backend says paid](frontend.png)

At the end, you see each page and the backend doors that it uses. The checker rejects a page that uses a door that does not exist.

## The design stages

The screens come from your requirements. Each requirement that you mark as "Must have now" gets a place on a page. You then see each page in four states: with content, empty, loading, and failed.

![The gallery. Seven pages come from the requirements of the shop](galeri.png)

After that, you play seven small incidents with buttons, fields, and cards. For example, a customer clicks **Pay** and nothing happens. You select what the customer must see.

### Test the design with people

You know where each button is, because you made the shop. A new customer does not. For this reason, the skill makes a small shop that people can click.

![An example of a test result with made-up data. Three of five people bought an item without help](orang.png)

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

## Design system for any app

You can use this part for any app: a booking page, a work app, a class, or a small tool for yourself. You do not need the other stages.

```text
/play-first design system
```

First, you see the problem. Four screens were made on four days. You ask for green buttons, and three screens stay blue.

![Four screens of a booking app. One screen is green and three screens are left behind](gaya.png)

1. Play the page. Then select your color, font, corners, and space.
2. Paste your decisions into the chat. A script makes the design system and a sheet with 13 components.
3. Claude adds one rule to your project: **look in the design system first, add what is missing, then build the page.**
4. A script examines the pages. It rejects a color or a size that is not in the design system.

This works with plain HTML and CSS, and with Tailwind CSS version 4. If you already have an app, a script first counts its colors and sizes. It does not change your files.

See an example that is not a shop: [a booking page for an AC service](../../contoh/jadwal-servis). The page is in Indonesian, and it does not send real bookings.

## Database and fast queries for any app

You can also use this part for any app that keeps data.

```text
/play-first database
```

An app is usually fast on day one, because it has little data. First, you see what happens with 100,000 rows.

![Ani's list in a booking app. The database reads 100,000 rows to get 12](data.png)

1. Play seven incidents. Three keep the data correct, and four keep the app fast. The words agree with your type of app.
2. Claude makes the records and their connections from your story.
3. A script rejects a connection that has no index, unless you write the reason.
4. A second script fills a temporary database with false data and runs each query. It rejects a query that reads much more than it uses. It does not touch your real database.

In the cake shop, this found searches that read a full table, although all the tests passed. Now [all 87 queries are measured](../../contoh/toko-kue/rancangan/hasil-query.md): 86 pass, and one reads many rows for a written reason. See an example that is not a shop: [an AC service schedule](../../contoh/jadwal-servis/rancangan/hasil-query.md).

To measure, you need PostgreSQL on your computer. Other databases are not supported.

## Code structure for any app

Code without a structure can work on day one. Some months later, one rule is in three places, and a change to one feature breaks another feature. Thus the design includes the code structure. You do not get more questions.

1. If you have code, Claude uses its language and its folders. If you do not, Claude suggests TypeScript.
2. The size agrees with your app. A small app has three features at most and no payments. A large app has nine features or more.
3. Each rule from your story gets one place in the code. The file `rancangan/struktur-kode.md` shows the places.
4. During the build, a script rejects code that crosses a limit. For example, a page must not call the database directly, and a feature must not use the internal parts of another feature.

| Language | Frameworks with a start structure |
| --- | --- |
| TypeScript | Fastify, Next.js, NestJS |
| Python | FastAPI, Django |
| Go | Standard library |
| PHP | Laravel |
| Java | Spring Boot |
| Rust | axum |

You can also use other languages, for example C#, Kotlin, Ruby, or Elixir. Claude makes the structure from the official documentation of the language. The script then does only some of the checks: the place of each file, and queries in the wrong place. It reports the calls between features as not tested (`BELUM DIUJI`), and Claude suggests a different tool.

The rules for the AI also include SOLID, YAGNI, KISS, and DRY. New JavaScript code is always TypeScript. To keep the context small, Claude reads one general guide and one language guide only.

In the cake shop, this script found two queries in the list of backend doors, although all the tests passed. We [moved them](../../contoh/toko-kue/rancangan/struktur-kode.md). The cake shop and the sample page of the AC service are still JavaScript, because we made them before this rule.

## Three tests for each requirement

Before you build, each requirement gets three cases. In "Learn step by step", you play all of them. In "Quick start", Claude writes them and must make them into tests when it builds the app. This includes the requirements about speed, security, and backups.

| Case | What it proves | Example: "exchange in 7 days or less" |
| --- | --- | --- |
| Positive | The normal path works | Day 3. The shop accepts the request. |
| Negative | The shop refuses what is not permitted | Day 10. The shop refuses and gives the reason. |
| Edge | The limit is correct | Exactly day 7. The shop accepts the request. |

![The coverage board. Each requirement has a positive, a negative, and an edge case](uji.png)

The clothes shop example has 36 requirements and 108 cases. You can play all of them. The checker rejects the design if a requirement does not have all three cases, or if you did not play them. If you change a case, you play only that case again.

## From design to a real app

The design is not the end. When you agree to build, each case becomes a test for the real app. The test has the same number as the case. A script then compares the test results with your design. It shows what passed, what is only partly tested, and what has no test.

Claude builds the app one step at a time:

1. Claude divides the design into small steps. Each step has three requirements at most. The first step is always a page that you can open.
2. Claude builds one step. The step is ready only when all its cases pass their tests.
3. You try the step and tell Claude what you see. Only then is the step complete. Your words go into `rancangan/langkah.md`.
4. If a new change breaks an old step, `/play-first` shows it. Claude repairs that step first.

If something fails, you do not get a raw error message. Claude tells you what happened, if your data is safe, and one thing to do.

The cake shop is now a [real app](../../contoh/toko-kue/backend) with pages, a backend, and a PostgreSQL database.

![Three pages of the cake shop on a phone: the cakes with the delivery dates, the cart, and a paid order](../toko-kue.png)

The tests open the pages in a browser and click the buttons. In one test, 100 customers pay at the same time for a day with 20 places. The backend asks exactly 20 of them for money.

| Result for the cake shop | Passed | Partly tested | Not tested |
| --- | --- | --- | --- |
| 69 cases | 63 | 4 | 2 |
| 5 incidents | 5 | 0 | 0 |
| 16 safeguards | 13 | 3 | 0 |

The pages get all their colors and sizes from the [design system](../../contoh/toko-kue/rancangan/design-system.md). If you change one color in one file, the full shop changes. A script finds colors that are not in the design system. It also finds text that is difficult to read.

The two cases that are not tested need real people. The [full result](../../contoh/toko-kue/rancangan/hasil-uji.md) and the pages are in Indonesian. The payments and the email are for practice only.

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

See these shop examples: a [clothes shop](../../contoh/toko-baju-lengkap) with all the stages, and a [cake shop](../../contoh/toko-kue) from **Quick start**. The cake shop makes 20 orders a day at most, and each order must arrive one day before.

## Safety

- The full design must include 16 security controls. Each control must have a test.
- The skill starts only when you call it.
- Claude must ask before it commits code, releases the app, or installs a package.
- The skill does not read `.env` files. Do not paste secret keys into the chat.
- An AI assistant in your design cannot move money.

## All the limits

- Shops have the most games: twelve stages, a page gallery, and a shop that people can click. The shop can have stock, or it can make each product after the order.
- For other apps, Claude writes your story into seven types of incidents. The checker cannot know if the story and the requirements agree with your business. Read them before you agree to build.
- Your own incidents are in one language only. The **ID** and **EN** buttons do not translate them.
- The games and the 108 cases examine the design. They do not examine the completed app. Claude must write the same cases as tests for the real app. The result script reads the names of the tests. It cannot know if a test is good.
- A complete design does not make an app secure. Before you accept real payments, ask a security expert to examine the app.
- The design test uses an example shop on one screen. It shows where people are confused. It does not measure the speed or the errors of the real app.
- The query script counts the rows that each query reads in false data. It does not measure many users at the same time. It supports only PostgreSQL.
- The structure script reads the text of the code. It finds calls in the wrong direction. It cannot decide if the code obeys SOLID, YAGNI, KISS, and DRY. It only marks code that is long or repeated.
- The gallery shows simple drawings. It is not a finished visual design.
- The Figma steps need a Figma account. The variable import needs a paid or Education plan. We tested the file formats, but not the full procedure in the Figma app.

## Change the skill

Before you send a change, run these commands:

```sh
node --test
node skills/play-first/scripts/check-rancangan.mjs contoh/toko-baju-lengkap
```

If you change the cake shop app, install PostgreSQL. Then run `npm ci` and `npm run tes` in `contoh/toko-kue/backend`.
