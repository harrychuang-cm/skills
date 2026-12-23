# Companion Skills: Checking And Adding Them

`uiux-director` hands part of its work to three skills kept in the same repository (cm-skills): `anti-ai-style`, `ds-governance`, and `storybook-product-prototype`. Installing `uiux-director` brings them along, because they are registered for it in `scripts/skill-dependencies.json`. A copy installed before that, or with `--no-deps`, can stand alone, and then the skill quietly works with its fallbacks while the PM never learns that something is missing.

This reference says how to notice that and put it right without the PM doing anything. Nothing here blocks or delays a request: every companion has a fallback (SKILL.md › Companion Skills).

## When To Check

Once per session, the first time a mode runs or a request is routed to another skill (skill-routing.md › Using A Routed Skill). Do not check for the first-touch question, for 「在這個專案啟用 uiux-director」, or for a request with nothing users see ([proactive-use.md](proactive-use.md)). After the check, do not repeat it or its sentence in that session; the statement that baseline rules were used (SKILL.md › Companion Skills) is still made in each output that used them. The check runs in every mode, `review` and `designer-check` included: what those two must not change is the project's UI source, and the installer writes only to the user's skills folder.

## Is A Companion Present

A companion is present when either of these holds:

- it is among the skills this session can use;
- its folder holds a `SKILL.md` and sits beside this skill's folder: `<skills folder>/<name>/SKILL.md`, where `<skills folder>` is the folder that holds `uiux-director/`.

When this `SKILL.md` is read straight from a cm-skills checkout, the three folders sit beside it, so all three are present.

When all three are present, say nothing about the check. One that the `project skills` line of the status check replaces or disables is not missing.

## Adding What Is Missing

1. **Where this copy lives.** Read the agent and the scope from the skills folder.

   | Skills folder | `--agent` | Scope |
   | --- | --- | --- |
   | `~/.claude/skills` | `claude` | user |
   | `~/.cursor/skills` | `cursor` | user |
   | `~/.agents/skills` | `codex` | user |
   | `.claude/skills`, `.cursor/skills`, or `.agents/skills` inside a project | as above | project: run nothing; go to When It Cannot Be Added |
   | Anywhere else (a plugin folder, a custom path) | unknown | run nothing; go to When It Cannot Be Added |

   A copy inside a project is not added to automatically: new skill folders there change what the team commits, and that is the team's decision. When the host does not say where this skill was loaded from, look for `uiux-director/SKILL.md` in the host's own user skills folder from the table; when it is not there, go to When It Cannot Be Added.

2. **Find the cm-skills checkout.** Look in this order and take the first that works:
   - `<skills folder>/.cm-skills-source.json`, written by the installer: its `repository` value;
   - the current workspace, when it holds `scripts/install_agent_skills.mjs`, `scripts/skill-dependencies.json`, and `uiux-director/SKILL.md`.

   A checkout counts only when `<repository>/scripts/install_agent_skills.mjs` exists (the file's `installer` value names the same path). Do not search the disk and do not download anything. With no checkout, go to When It Cannot Be Added.

3. **Run the installer.** One command, from any folder:

   ```sh
   node <repository>/scripts/install_agent_skills.mjs --agent <agent> --scope user --skill <name> --missing-only
   ```

   For the companions, `<name>` is `uiux-director`: the installer then adds what is registered for it. The same steps install one skill a request needs, with that skill as `<name>` ([skill-routing.md](skill-routing.md) › Installing On Demand). The two uses differ only in when they run: the companions are checked once per session, all three together; a routed skill is looked for when a request needs it, one at a time.

   `--missing-only` installs what this skill needs and is not there yet, and leaves every existing copy as it is, this skill's own included. Never add `--force`, and never remove or replace an installed skill. When the host asks the user to approve the command and the user declines, or the command fails, go to When It Cannot Be Added. So does a companion that is still not present after the command, such as a folder left without a `SKILL.md`.

4. **Say it in one sentence**: which skills were added and from where. The reply still opens with the sentence that names the mode and gives the result; this sentence comes second, because something was installed on the PM's computer and they should not have to look for that.

   > 已補裝 `ds-governance`（來源：`<repository>`）。

   The installer knows nothing of `SKILLS.md`: when it also added a companion the project replaces or disables, name it in the same sentence.

5. **Use them in this session.** A skill added during a session is often not in the session's skill list yet. Read `<skills folder>/<name>/SKILL.md` directly and follow it, for the ones this request uses: `anti-ai-style` and `ds-governance` in `build`, `review`, and `fix`; `storybook-product-prototype` only when a Storybook prototype or its handoff documents are asked for. Later requests in the same session do the same when they need one this request did not.

`design-system-governance` is an older skill from another source. It does not count as `ds-governance`. When both are installed after step 3, say once that the two overlap and that removing the older folder is the user's decision. Remove nothing.

## When It Cannot Be Added

This covers: no checkout found, a copy inside a project or in an unknown place, a host that cannot run commands, a command that failed or was declined, and a companion still missing after the command.

Say once, in one sentence, which skills are missing, and give the command. Name every missing one, whether or not this request needs it. Put the sentence after the requested result, at the end of the reply: the PM asked for something else, and that comes first. Then go on with the fallbacks in SKILL.md › Companion Skills. Ask the PM nothing.

> 這台電腦還沒裝 `anti-ai-style`、`ds-governance`，這次先用內建的精簡規則。要補裝的話，在 cm-skills 資料夾執行（沒有這個資料夾的話，請當初幫你安裝 skill 的人執行）：`node scripts/install_agent_skills.mjs --agent claude --scope user --skill uiux-director --missing-only`

This sentence also covers what SKILL.md asks for when `anti-ai-style` is unavailable: it says the baseline rules were used.

For a copy inside a project, the command ends with `--scope project --project-root <project> --skill uiux-director --missing-only`. When the command failed, add the first line of its error.

## `figma-m3-variables`

It is not maintained in cm-skills, so the installer never adds it and this check does not look for it. When Figma Variables work comes up and it is absent, say in one sentence that it is installed separately when the designer needs Figma Variables, give the designer the Token Plan table, and run no installer for it.
