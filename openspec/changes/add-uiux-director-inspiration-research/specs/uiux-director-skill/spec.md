## ADDED Requirements

### Requirement: Inspiration research and the decision board

The skill SHALL look at how shipped products solve a problem on design platforms (such as Mobbin, Page Flows, Pinterest, Dribbble, Behance, and web galleries) without being asked in two moments: during `discover` research, for how products in the category structure each core task and for the visual mood of the product manager's feeling words; and in `feature-change`, when an added feature brings a pattern the product does not have yet, meaning no screen, convention, or recipe in `COMPONENT_GUIDE.md` covers it. It SHALL also look in any mode when a person asks. It SHALL NOT look for a pattern the product already has, for a copy, spacing, or styling edit, or for a pattern the product manager already gave references for. Before starting it SHALL say in one sentence what it looks for and where, without waiting for an answer.

When looking, the skill SHALL use a browser tool that drives the person's own browser when the host has one, opening at most about fifteen pages for one decision, and SHALL NOT download in bulk, run a script over a site, save images, or keep a copy of a page. At a sign-in wall, a paywall, a captcha, or a block it SHALL stop on that platform, SHALL NOT sign in for the person or type a password, and SHALL NOT try to get around the wall. Without such a tool it SHALL use web search and fetch for public pages; with neither it SHALL say that the search could not be run and give the search words and search links.

Each example SHALL be recorded with its platform, product or designer, what it shows, its pattern, its kind (`shipped` or `concept`), its link, and the date it was accessed, following the source rules of product research. A `concept` example SHALL inform look and mood only. The skill SHALL NOT copy what was seen into the project or onto the board: no screenshots, saved images, image addresses, or a brand's colors, logo, illustrations, or wording.

The skill SHALL lay the patterns out on a decision board written to `product-design/decisions/<YYYY-MM-DD>-<topic>.html` from the skill's template, in the document language, and before the document language is recorded SHALL give the same content in the conversation as a table. A board SHALL answer one feature or core task with one to three decisions of two or three options each; it SHALL lead with the recommended option for each decision and the principle or convention that decided it; each option SHALL have a wireframe sketch drawn from the template's blocks in the product's own words, what users see first with the counted steps, the screens and components it touches with new data, API calls, or changed logic marked as needing engineering confirmation and no time estimates, the principles it follows or works against, and the examples with links; each option not recommended SHALL have the condition under which it is the better choice. The board SHALL load nothing from outside its file. The skill SHALL render and look at the board before handing it over.

In `feature-change` the skill SHALL wait for the person's choice before continuing, unless the request already said to go ahead, in which case it SHALL take the recommended option and say so. After the choice it SHALL set the board's status to the chosen option and the date, continue the mode with that option, and append a `DECISION_LOG.md` entry that names the board; a choice outside the person's areas SHALL be recorded `unconfirmed` with an Open Question for whoever decides it.

#### Scenario: A feature the product has no pattern for

- **WHEN** the product manager asks in `feature-change` to add 到價提醒 and no screen, convention, or recipe covers an alert entry
- **THEN** the skill says in one sentence that it is looking at how other apps place an alert entry, looks on two or three platforms, writes `product-design/decisions/<date>-price-alert.html` with two or three options for the entry, leads the reply with the recommended option and its reason, and waits for the choice before answering where the entry goes

#### Scenario: A sign-in wall

- **WHEN** Mobbin asks for a sign-in while the skill browses through the person's browser
- **THEN** the skill stops on Mobbin, types nothing into the sign-in form, says in one sentence that Mobbin needs the person signed in, and goes on with the other platforms; the board's Limits name Mobbin and why

#### Scenario: No copied pictures on the board

- **WHEN** the skill writes a decision board after seeing a pattern on Dribbble
- **THEN** the board shows the pattern only as a wireframe drawn with the template's blocks in the product's own words, links to the Dribbble page, labels the example `concept`, and contains no `<img>`, no image address, and no file loaded from outside

##### Example: what the board may and may not hold

| Seen on the platform | On the board |
| --- | --- |
| A shipped app's alert button in the stock page's top bar | A sketch of this product's stock page with the button highlighted, and a link to the page |
| A designer's shot with a gradient and the brand's logo | A link labeled 概念稿, and nothing of its colors or logo |
| A screenshot the PM supplied | Kept in `product-design/references/` and linked, not shown |

#### Scenario: A small edit gets no search

- **WHEN** the request changes the wording of an existing alert button
- **THEN** the skill does not look on any platform and writes no decision board
