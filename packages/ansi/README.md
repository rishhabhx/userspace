# @userspace-dev/ansi

Parse, clean and render terminal output for the web and for agents.

- **Streaming.** Output can be cut anywhere, even inside an escape code or a character.
- **Follows the cursor.** Spinners, progress bars and redrawn lines become the lines a person would see. Scroll regions, tab stops and line drawing work too.
- **Made for models too.** Plain text within a line budget, without text that was hidden from people.
- **Safe to render.** Text is escaped, links are checked, and a few bytes of hostile output cannot blow up memory.
- **No dependencies.** ESM, typed, for browsers, Node.js and edge runtimes.

## Install

```bash
npm install @userspace-dev/ansi
```

## Show live output

`createScreen` keeps what is on screen. Unchanged lines keep their identity, so they can be memoized.

```ts
import { createScreen, toCss } from "@userspace-dev/ansi"

const screen = createScreen({ maxLines: 5000 })

for await (const chunk of process.stdout) {
  screen.write(chunk)
  render(screen.lines())
}

// { id, segments: [{ text, style, link? }] }
```

```tsx
{
  screen.lines().map((line) => (
    <div key={line.id}>
      {line.segments.map((segment, i) => (
        <span key={i} style={toCss(segment.style)}>
          {segment.text}
        </span>
      ))}
    </div>
  ))
}
```

## Give output to a model

```ts
import { toText } from "@userspace-dev/ansi"

toText(output, { maxLines: 200 })
```

A hundred spinner frames become one line. Longer output keeps its start and, mostly, its end, where errors tend to be. Concealed text (`ESC [8m`) is dropped, because a person reviewing the same output never sees it and it can carry instructions meant only for the model.

## Render finished output

```ts
import { toHtml } from "@userspace-dev/ansi"

pre.innerHTML = toHtml(output)
```

## Everything else

```ts
import {
  createAnsiStream,
  createParser,
  parse,
  strip,
} from "@userspace-dev/ansi"

strip("\x1b[31merror\x1b[0m") // "error"

parse("\x1b[31merror\x1b[0m") // [{ text: "error", style: { fg: 1 } }]

const parser = createParser()
parser.write("\x1b[3") // []
parser.write("1merror") // [{ text: "error", style: { fg: 1 } }]

response.body
  .pipeThrough(new TextDecoderStream())
  .pipeThrough(createAnsiStream())
```

| Function                                    | Use it for                               |
| ------------------------------------------- | ---------------------------------------- |
| `createScreen`                              | Live output that moves the cursor        |
| `toText`                                    | Models, search and plain logs            |
| `toHtml`, `toCss`                           | Rendering on a page                      |
| `parse`, `createParser`, `createAnsiStream` | Styled segments, without cursor movement |
| `strip`                                     | Removing codes and keeping all text      |

## Colors

A color is a palette index from 0 to 255 or a hex string. The 16 named colors use the CSS variables `--ansi-0` to `--ansi-15` when you define them. Otherwise they come from a palette that follows `color-scheme` and has a contrast of at least 4.5:1 on white and near-black. Text on a background turns black or white where it would be hard to read, unless the program chose both colors exactly. Define `--ansi-foreground` and `--ansi-background` as well when you theme backgrounds.

## Security

Treat terminal output as untrusted.

- `toHtml` escapes text and attributes, and only renders `http`, `https` and `mailto` links.
- `parse` and `createScreen` leave out links with any other protocol. Pass `protocols` to allow more.
- Titles, clipboard commands, images and other sequences are ignored.
- Nothing throws on malformed input, and cursor movement cannot grow a line without limit.

`toHtml` uses inline styles, which a strict `style-src` policy blocks. Rendering segments with `toCss` in React on the client does not need them.

## Limits

- Characters are measured the way `string-width` does it. Terminals disagree about some emoji, so a line that mixes them with cursor movement may be off by a column.
- A line costs about as much memory as its text. Once something in the middle of it changes, that becomes roughly 25 bytes per character.
- A single character is cut after 64 code units, which no real one reaches.
- Origin mode, insert mode and double-width lines are not supported.
- Full-screen programs run on the alternate screen, which is discarded when they exit.

## License

MIT
