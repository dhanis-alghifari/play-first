<div align="center">

# play-first

**Play the app first. Then build it.**

A Claude Code skill for beginners. It takes you from an app idea to a working app, one feature at a time. The app can be an online shop, a booking page, an office tool, or an app only for you.

[Try the demo](#try-it-in-one-minute) · [Install](#install) · [Use](#use) · [Full guide](docs/en/guide.md) · [Bahasa Indonesia](README.id.md)

![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-27408b)
![MIT license](https://img.shields.io/badge/license-MIT-8a5a00)

![Two people buy the last shirt. First there is no rule and the stock becomes minus one. Then there is a rule and one person gets the shirt.](docs/en/demo.gif)

</div>

## Why

You have one shirt in stock. Two people pay for it. Who gets the shirt?

An AI tool can build your app quickly. But it can also make this decision for you, and you may not notice. With play-first, you see the problem first. Then you make the decision.

## Try it in one minute

You do not need an account, a server, or Claude Code for the demo.

1. On this page, click **Code**. Then click **Download ZIP**.
2. Open the ZIP file.
3. Open `contoh/toko-baju-lengkap/play/cepat/index.html` in your browser.
4. Click **EN** to use English.

For an example that is not a shop, open `contoh/jadwal-servis/play/cepat/index.html`. Its story is in Indonesian.

![Quick start: five incidents on one page](docs/en/cepat.png)

## Install

You need [Claude Code](https://claude.com/claude-code) and Node.js 22.20 or later. Open a terminal in your project folder. Then run this command:

```sh
npx skills add dhanis-alghifari/play-first --agent claude-code
```

## Use

1. Open Claude Code in your project folder. Type `/play-first` and your idea:

   ```text
   /play-first I want to make an online clothes shop. I am a beginner.
   ```

   It does not have to be a shop:

   ```text
   /play-first I want an app where my staff ask for leave.
   ```

2. Answer a few short questions, one at a time. If you do not know the answer, ask for a suggestion.
3. Open the page that Claude gives you. Play the five incidents with the most risk in your app, and select a rule for each one.
4. Click **Copy my decisions**. Paste the text into the chat.

Claude then completes the design, marks its own suggestions, and checks everything. You can change each suggestion. Claude does not build the app before you agree.

Then Claude builds one feature. You try it in your browser and tell Claude what you see. Only then does Claude build the next one.

To continue at any time, type `/play-first`. You see what is complete and one next step. For example, translated from Indonesian:

```text
Servis Sejuk
Complete: 2 of 6

✓ See the free hours
✓ Sign up and log in
▶ Book one hour (ready to try)
· Cancel a booking
· Finish a job with a photo
· Move a job to another technician

Next: Book 10:00 on Saturday. Then try to book the same hour again.
```

## What you get

| File | Contents |
| --- | --- |
| `SPEC.md` | What the app must do, and your decisions |
| `PLAN.md` and `schema.sql` | The database design and the build order |
| `rancangan/` | The backend, 16 security controls, the code structure, and three test cases for each requirement |
| `CLAUDE.md` | Rules for the AI that builds the app |

## Does it work?

We used the design of a [cake shop](contoh/toko-kue) to build a [real app](contoh/toko-kue/backend). Each case in the design became a test. In one test, 100 customers pay at the same time for a day with 20 places. The backend asks exactly 20 of them for money.

![Three pages of the cake shop on a phone: the cakes with the delivery dates, the cart, and a paid order](docs/toko-kue.png)

| Result for the cake shop | Passed | Partly tested | Not tested |
| --- | --- | --- | --- |
| 69 cases | 63 | 4 | 2 |
| 5 incidents | 5 | 0 | 0 |
| 16 safeguards | 13 | 3 | 0 |

The payments and the email in this app are for practice only.

## When you need more

You do not need these parts to start. The [full guide](docs/en/guide.md) explains them.

- **Learn one part in detail.** For a shop, there are [twelve stages](docs/en/guide.md#the-stages) that you can play. For other apps, you can play the database and the backend.
- **Test the design with people**, or [use Figma](docs/en/guide.md#the-design-stages).
- **Make a design system for any app**, not only a shop: [`/play-first design system`](docs/en/guide.md#design-system-for-any-app).
- **Design a database for any app and find slow queries**: [`/play-first database`](docs/en/guide.md#database-and-fast-queries-for-any-app).

## Limits

- Shops have the most games. For [other apps](docs/en/guide.md#apps-that-are-not-shops), Claude puts your story into seven types of incidents. The checker cannot know if the story agrees with your business, so read it carefully.
- A feature is complete only after its tests pass and you try it. The scripts read the names and the results of the tests. They cannot know if a test is good.
- A complete design does not make an app secure. Before you accept real payments, ask a security expert to examine the app.

See [all the limits](docs/en/guide.md#all-the-limits).

## Contribute

[Report a problem](https://github.com/dhanis-alghifari/play-first/issues/new?template=problem-report.md) or [suggest an incident](https://github.com/dhanis-alghifari/play-first/issues/new?template=incident-idea.md). Before you send a change, run `node --test`.

Dhanis Al Ghifari made this skill with Claude Code. License: [MIT](LICENSE).
