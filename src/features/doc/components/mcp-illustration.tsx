import { useId } from "react"

import styles from "./mcp-illustration.module.css"

type Kind = "direct" | "integrations" | "architecture" | "request" | "updates"
type Tone = "blue" | "green" | "amber" | "neutral"

const descriptions: Record<
  Kind,
  { title: string; description: string; height: number }
> = {
  direct: {
    title: "An API call already works",
    description:
      "The model proposes arguments. Your application validates them and calls the issue tracker API. MCP is not required for this path.",
    height: 250,
  },
  integrations: {
    title: "The work multiplies at the boundaries",
    description:
      "Three AI applications each connect to three services. The nine crossing connections represent separate application-to-service adapters in this hypothetical example.",
    height: 390,
  },
  architecture: {
    title: "One host, two independent client-server connections",
    description:
      "The host contains the model, permission checks, and two MCP clients. Each client communicates with its own MCP server. Outside the host, each server calls a separate existing service API. MCP connects clients to servers; service API calls are a separate boundary.",
    height: 640,
  },
  request: {
    title: "Discover first. Decide. Then execute.",
    description:
      "The host lists the server's tools and makes them available to the model. The model proposes a search. After a permission check, the host calls the server. The server searches the API, returns results, and the model uses them to draft a reply.",
    height: 580,
  },
  updates: {
    title: "The tool menu can change",
    description:
      "When a server adds a capability, clients subscribed to tool-list changes receive a notification and fetch the tool list again. Discovering a change does not guarantee that the new behavior is backward compatible.",
    height: 330,
  },
}

function Box({
  x,
  y,
  width = 190,
  height = 66,
  title,
  subtitle,
  tone = "neutral",
}: {
  x: number
  y: number
  width?: number
  height?: number
  title: string
  subtitle?: string
  tone?: Tone
}) {
  return (
    <g className={styles[tone]}>
      <path
        d={`M ${x + 10} ${y + 1} Q ${x + width / 2} ${y - 1} ${x + width - 10} ${y + 1} Q ${x + width + 1} ${y} ${x + width} ${y + 12} L ${x + width - 1} ${y + height - 11} Q ${x + width} ${y + height + 1} ${x + width - 12} ${y + height} L ${x + 11} ${y + height - 1} Q ${x - 1} ${y + height} ${x + 1} ${y + height - 12} L ${x} ${y + 12} Q ${x - 1} ${y} ${x + 10} ${y + 1} Z`}
        className={styles.box}
      />
      <text
        x={x + width / 2}
        y={y + (subtitle ? height / 2 - 3 : height / 2 + 5)}
        textAnchor="middle"
        className={styles.label}
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 19}
          textAnchor="middle"
          className={styles.secondary}
        >
          {subtitle}
        </text>
      )}
    </g>
  )
}

function Arrow({
  d,
  marker,
  tone = "neutral",
  dashed = false,
}: {
  d: string
  marker: string
  tone?: Tone
  dashed?: boolean
}) {
  return (
    <path
      d={d}
      className={`${styles.arrow} ${styles[tone]}`}
      strokeDasharray={dashed ? "5 6" : undefined}
      markerEnd={`url(#${marker})`}
    />
  )
}

function Direct({ marker }: { marker: string }) {
  return (
    <>
      <text x="36" y="43" className={styles.eyebrow}>
        A perfectly useful starting point
      </text>
      <Box
        x={30}
        y={85}
        width={180}
        title="Model"
        subtitle="Proposes arguments"
        tone="blue"
      />
      <Box
        x={270}
        y={85}
        width={180}
        title="Your function"
        subtitle="Validates + calls"
        tone="amber"
      />
      <Box
        x={510}
        y={85}
        width={180}
        title="Existing API"
        subtitle="Searches issues"
        tone="green"
      />
      <Arrow d="M 216 117 Q 240 114 261 117" marker={marker} />
      <Arrow d="M 456 117 Q 480 120 501 117" marker={marker} />
      <path d="M 285 164 Q 360 177 436 163" className={styles.underline} />
      <text x="360" y="204" textAnchor="middle" className={styles.note}>
        You already own this integration.
      </text>
    </>
  )
}

function Integrations({ marker }: { marker: string }) {
  const apps = ["Desktop assistant", "Coding editor", "Support assistant"]
  const services = ["Issue tracker", "Documents", "Deployments"]
  return (
    <>
      <text x="38" y="42" className={styles.eyebrow}>
        AI applications
      </text>
      <text x="492" y="42" className={styles.eyebrow}>
        Existing services
      </text>
      {apps.flatMap((_, app) =>
        services.map((_, service) => (
          <path
            key={`${app}-${service}`}
            d={`M 228 ${100 + app * 92} C 324 ${100 + app * 92}, 396 ${100 + service * 92}, 486 ${100 + service * 92}`}
            className={styles.connection}
            markerEnd={`url(#${marker})`}
          />
        ))
      )}
      {apps.map((title, index) => (
        <Box
          key={title}
          x={30}
          y={67 + index * 92}
          width={198}
          title={title}
          tone="blue"
        />
      ))}
      {services.map((title, index) => (
        <Box
          key={title}
          x={492}
          y={67 + index * 92}
          width={198}
          title={title}
          tone="green"
        />
      ))}
      <text x="360" y="347" textAnchor="middle" className={styles.note}>
        3 applications × 3 services = 9 adapters
      </text>
      <path d="M 220 359 Q 360 367 502 358" className={styles.underline} />
    </>
  )
}

function Architecture({ marker }: { marker: string }) {
  const lanes = [
    { x: 68, center: 188, name: "Issues", api: "Issue tracker API" },
    { x: 412, center: 532, name: "Documents", api: "Documents API" },
  ]

  return (
    <>
      <rect
        x="24"
        y="24"
        width="672"
        height="264"
        rx="18"
        className={styles.group}
      />
      <text x="48" y="55" className={styles.eyebrow}>
        Host · support application
      </text>
      <Box
        x={68}
        y={82}
        width={240}
        height={62}
        title="Model + orchestration"
        subtitle="Proposes a tool call"
        tone="blue"
      />
      <Box
        x={412}
        y={82}
        width={240}
        height={62}
        title="Permission checks"
        subtitle="Decides whether to execute"
        tone="amber"
      />
      <Arrow d="M 314 113 L 405 113" marker={marker} />
      <path d="M 532 149 L 532 174 L 188 174" className={styles.connection} />
      <Arrow d="M 188 174 L 188 199" marker={marker} />
      <Arrow d="M 532 174 L 532 199" marker={marker} />
      <path
        d="M 24 348 L 310 348 M 410 348 L 696 348"
        className={styles.boundary}
      />
      <text x="360" y="354" textAnchor="middle" className={styles.mono}>
        MCP
      </text>
      {lanes.map(({ x, center, name, api }) => (
        <g key={name}>
          <Box
            x={x}
            y={206}
            width={240}
            height={62}
            title={`${name} MCP client`}
            tone="blue"
          />
          <path
            d={`M ${center} 276 L ${center} 380`}
            className={`${styles.arrow} ${styles.blue}`}
            markerStart={`url(#${marker})`}
            markerEnd={`url(#${marker})`}
          />
          <Box
            x={x}
            y={388}
            width={240}
            height={62}
            title={`${name} MCP server`}
            tone="green"
          />
          <Arrow
            d={`M ${center} 456 L ${center} 512`}
            marker={marker}
            tone="green"
          />
          <text x={center + 16} y="491" className={styles.secondary}>
            API call
          </text>
          <Box
            x={x}
            y={520}
            width={240}
            height={62}
            title={api}
            subtitle="Existing service"
          />
        </g>
      ))}
      <text x="360" y="618" textAnchor="middle" className={styles.secondary}>
        Each server calls its service API through a separate integration.
      </text>
    </>
  )
}
function Request({ marker }: { marker: string }) {
  const lanes = [110, 350, 610]
  const messages = [
    { from: 110, to: 610, y: 112, text: "tools/list", tone: "green" as const },
    {
      from: 610,
      to: 110,
      y: 158,
      text: "Names, descriptions, schemas",
      dashed: true,
    },
    { from: 110, to: 350, y: 224, text: "Request + tools" },
    {
      from: 350,
      to: 110,
      y: 270,
      text: "Propose search_issues",
      tone: "blue" as const,
    },
    { from: 110, to: 610, y: 366, text: "tools/call", tone: "green" as const },
    { from: 610, to: 110, y: 426, text: "Matching issues", dashed: true },
    { from: 110, to: 350, y: 484, text: "Results as context" },
    {
      from: 350,
      to: 110,
      y: 534,
      text: "Draft a reply",
      tone: "blue" as const,
      dashed: true,
    },
  ]
  return (
    <>
      {lanes.map((x) => (
        <path key={x} d={`M ${x} 81 L ${x} 552`} className={styles.boundary} />
      ))}
      <Box x={35} y={24} width={150} height={50} title="Host" tone="amber" />
      <Box x={275} y={24} width={150} height={50} title="Model" tone="blue" />
      <Box
        x={535}
        y={24}
        width={150}
        height={50}
        title="MCP server"
        tone="green"
      />
      {messages.map(({ from, to, y, text, tone, dashed }) => (
        <g key={y}>
          <Arrow
            d={`M ${from} ${y} Q ${(from + to) / 2} ${y - 2} ${to + (to > from ? -7 : 7)} ${y}`}
            marker={marker}
            tone={tone}
            dashed={dashed}
          />
          <text
            x={(from + to) / 2}
            y={y - 12}
            textAnchor="middle"
            className={styles.message}
          >
            {text}
          </text>
        </g>
      ))}
      <Box
        x={30}
        y={294}
        width={160}
        height={43}
        title="Check permission"
        tone="amber"
      />
      <text x="610" y="393" textAnchor="middle" className={styles.secondary}>
        Calls the existing API
      </text>
    </>
  )
}

function Updates({ marker }: { marker: string }) {
  return (
    <>
      <text x="36" y="43" className={styles.eyebrow}>
        A capability is added
      </text>
      <Box
        x={30}
        y={92}
        width={254}
        height={132}
        title="Issues MCP server"
        tone="green"
      />
      <text x="157" y="191" textAnchor="middle" className={styles.mono}>
        + get_checkout_incident
      </text>
      <Box x={488} y={67} width={202} title="Desktop client" tone="blue" />
      <Box x={488} y={201} width={202} title="Editor client" tone="blue" />
      <Arrow
        d="M 291 137 C 353 137 407 100 480 100"
        marker={marker}
        tone="green"
      />
      <Arrow
        d="M 291 181 C 353 181 407 234 480 234"
        marker={marker}
        tone="green"
      />
      <text x="384" y="171" textAnchor="middle" className={styles.message}>
        List changed
      </text>
      <text x="360" y="302" textAnchor="middle" className={styles.note}>
        Subscribed clients fetch the tool list again.
      </text>
    </>
  )
}

const illustrations = {
  direct: Direct,
  integrations: Integrations,
  architecture: Architecture,
  request: Request,
  updates: Updates,
}

/** Keep explanatory diagrams in the page: their text and colors follow its theme. */
export function McpIllustration({ kind }: { kind: Kind }) {
  const id = useId().replace(/\W/g, "")
  const { title, description, height } = descriptions[kind]
  const Illustration = illustrations[kind]
  const marker = `mcp-arrow-${id}`

  return (
    <figure className={`not-prose ${styles.figure}`}>
      <div
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={`${title}. Scroll horizontally on small screens.`}
      >
        <svg
          className={styles.canvas}
          viewBox={`0 0 720 ${height}`}
          width="720"
          height={height}
          role="img"
          aria-labelledby={`mcp-title-${id} mcp-description-${id}`}
        >
          <title id={`mcp-title-${id}`}>{title}</title>
          <desc id={`mcp-description-${id}`}>{description}</desc>
          <defs>
            <marker
              id={marker}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1 L 8 5 L 1 9"
                fill="none"
                stroke="context-stroke"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
          </defs>
          <Illustration marker={marker} />
        </svg>
      </div>
      <figcaption className={styles.caption}>{title}</figcaption>
    </figure>
  )
}
