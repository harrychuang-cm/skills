# skill-instruction-durability Specification

## Purpose

Defines how the two design-system skills lay out their instructions so that binding rules survive conversation compaction and truncated tool output during long runs.

## Requirements

### Requirement: Standing rules come first

The SKILL.md of `design-system-to-storybook` and of `design-system-extractor` SHALL place every gate, the first actions, and the rule for re-reading the file before a single `<!-- standing-rules-end -->` marker. The text between the frontmatter and that marker SHALL NOT exceed 19,000 characters. `design-system-to-storybook` SHALL also place its long-running implementation protocol before the marker.

#### Scenario: Compaction keeps only the start of the skill

- **WHEN** a host keeps only the first 20,000 characters of the skill after compacting the conversation
- **THEN** every gate of that skill is still present in the kept text

#### Scenario: A gate is added after the marker

- **WHEN** a maintainer adds a heading ending in `Gate` after the marker
- **THEN** the skill layout test fails and names that heading

---
### Requirement: Skill file fits one read

Each of the two SKILL.md files SHALL be at most 500 lines and at most 36,000 characters. Detail beyond that SHALL live in `references/`, and SKILL.md SHALL name the reference and the point at which to read it.

#### Scenario: File grows past the limit

- **WHEN** an edit makes SKILL.md longer than 36,000 characters
- **THEN** the skill layout test fails and reports the measured size and the limit

#### Scenario: Reference is missing or orphaned

- **WHEN** SKILL.md names a bundled path that does not exist, or a file in `references/` is not named in SKILL.md
- **THEN** the skill layout test fails and names the path

---
### Requirement: Re-read rule

Both SKILL.md files SHALL instruct the agent to re-read SKILL.md from disk, in parts of at most 250 lines, before the next edit when the conversation was compacted, when work resumes in a new session, or when the final `Resource Map` heading is not visible in context.

#### Scenario: Work resumes after compaction

- **WHEN** the agent continues a run and the `Resource Map` heading is not in its context
- **THEN** the kept part of the skill instructs it to re-read the file before editing

---
### Requirement: Stable gate and pass names

Restructuring SKILL.md SHALL keep the names of gates and passes that other skills, exported prompts, and documentation refer to.

#### Scenario: Designer pastes an exported review prompt

- **WHEN** the prompt exported by the review page asks for the `Review Decision Apply Pass`
- **THEN** SKILL.md contains that name and points to the reference that holds its steps
