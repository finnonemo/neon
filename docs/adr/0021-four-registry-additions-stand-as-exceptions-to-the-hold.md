# Four registry additions stand as exceptions to the hold

> Status: Accepted, 2026-12-24.

[ADR 0015](0015-neon-holds-at-bug-fixes-until-the-web-gate.md) holds the registry at bug fixes until Core's web gate passes, and [ADR 0020](0020-approved-functional-patterns-reach-skills-and-examples-before-the-gate.md) keeps that hold for the shell, the layouts and the registry. On 2026-12-22 four pull requests added behaviour to registry items anyway. They came from feedback on moving an existing dashboard onto Neon 1.0.3, and the owner approved each merge without being told that it crossed the hold. The conflict was found on 2026-12-24 and put to the owner, who chose to keep the four and record them.

## Decisions

- **These four stay:**
  - #388: radio and checkbox items in the dropdown menu, from Core's Menu with Selection.
  - #391: Core's Overflow type in Pagination, and an ellipsis that opens a menu of pages.
  - #392: the avatar's `mark` variant, which picks its initials' ink by contrast. It is not in Core.
  - #393: the Skeleton item, from Core's Skeleton tokens. Core has no Skeleton doc; Core's replaces it when there is one.
- **The reason they can stay:** none touches the shell or a layout, so the shell still changes once, at the rebuild after the gate. Each passed the full checks.
- **The hold itself is unchanged.** These are four named exceptions, not a new rule. The next addition to the registry, a layout or the shell waits for the gate, or for the owner's approval given with the hold in view.
- **Two requests from the same feedback wait for the gate,** decided the same day:
  - #378: a Section item, with Core's [Section heading](../../core/components/section-heading.md) as its Counterpart. Until then [page anatomy](../../skills/neon-audit/references/page-anatomy.md#sections) carries the rules for a section and a band of figures.
  - #385: a prop that replaces the Sidebar's mark, for internal tools only. The default stays the Finnomena logo, and a Finnomena product may not replace it. It lands with the shell rebuild.

## Considered

- **Revert the four:** rejected. They work, they are tested, and apps would lose them only to get them back after the gate.
- **End the hold on the registry:** rejected. Nothing yet scores a web screen, which is why ADR 0015 set it.
- **Build the Section item and the mark prop now, as two more exceptions:** rejected. The mark prop changes the shell, which would then change twice.
