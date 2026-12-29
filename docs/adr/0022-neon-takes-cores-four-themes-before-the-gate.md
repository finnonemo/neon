# Neon takes Core's four themes before the gate

> Status: Accepted, 2026-12-30. The owner asked for the four themes that day, and for this to be finished after being told it crosses the hold.

Core has four themes: Light, Ash (mid grey), Onyx (dark grey) and Dark (black). Neon had Light and Dark. [ADR 0015](0015-neon-holds-at-bug-fixes-until-the-web-gate.md) holds the registry at bug fixes and Core resyncs until the web gate, and a new value of `AppRoot`'s `colorScheme` is new behaviour, so it is recorded here as an exception, as [ADR 0021](0021-four-registry-additions-stand-as-exceptions-to-the-hold.md) asks.

## Decisions

- **`AppRoot` takes `light`, `ash`, `onyx` or `dark`.** The default stays `light`, so no app changes until it asks.
- **The OS preference never picks Ash or Onyx.** A dark OS gives Dark, as before. A person or the app picks the other two.
- **Both are dark to anything that knows two schemes:** the browser's `color-scheme`, the toast, the logo and the `dark:` variant.
- **Their colors are written by the Core sync, whole.** The Role table has no column for them: a token has a value in every theme. The blocks come after Dark's and declare every role Dark's do, because the OS-preference block matches a page on Ash or Onyx too.
- **A role with no Core token takes its dark value in both.** These are provisional: the brand and secondary washes, the heavy line, the subtle brand line and the CDS brand text. Core's tokens replace them when it has some.
- **Immersive Themes don't change.** They set their own colors over any theme.
- **The shell and the layouts don't change,** apart from which logo the two themes show. The hold on everything else stands.

## Considered

- **Wait for the gate:** rejected. The gate scores what a screen holds, not its theme, and each resync until then would drop two of Core's four themes.
- **Give a dark Android Onyx in place of Dark:** rejected. A web page can't tell reliably, and one site would look different per device.
- **Have the OS-preference block exclude the two themes:** rejected. Apps have copies of that selector; the order of the blocks works without touching them.
