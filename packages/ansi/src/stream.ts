import { createParser, type ParserOptions, type Segment } from "./parser.ts"

/**
 * A transform stream from text to segments.
 *
 * @example
 * response.body
 *   .pipeThrough(new TextDecoderStream())
 *   .pipeThrough(createAnsiStream())
 */
export function createAnsiStream(
  options?: ParserOptions
): TransformStream<string, Segment[]> {
  const parser = createParser(options)

  return new TransformStream<string, Segment[]>({
    transform(chunk, controller) {
      const segments = parser.write(chunk)
      if (segments.length > 0) controller.enqueue(segments)
    },
    flush(controller) {
      const segments = parser.end()
      if (segments.length > 0) controller.enqueue(segments)
    },
  })
}
