import type { TechStack } from "../types/tech-stack"

/** Every key is the id of a symbol in `src/assets/images/tech-stack.svg`. */
export const TECH_STACK: TechStack[] = [
  {
    category: "Languages",
    items: [
      {
        key: "typescript",
        title: "TypeScript",
        href: "https://www.typescriptlang.org",
      },
      {
        key: "javascript",
        title: "JavaScript",
        href: "https://developer.mozilla.org/docs/Web/JavaScript",
      },
      { key: "python", title: "Python", href: "https://www.python.org" },
      { key: "go", title: "Go", href: "https://go.dev" },
      { key: "rust", title: "Rust", href: "https://www.rust-lang.org" },
    ],
  },
  {
    category: "Frontend",
    items: [
      { key: "react", title: "React", href: "https://react.dev" },
      { key: "nextdotjs", title: "Next.js", href: "https://nextjs.org" },
      {
        key: "tailwindcss",
        title: "Tailwind CSS",
        href: "https://tailwindcss.com",
      },
      { key: "shadcnui", title: "shadcn/ui", href: "https://ui.shadcn.com" },
      { key: "radixui", title: "Radix UI", href: "https://www.radix-ui.com" },
      { key: "baseui", title: "Base UI", href: "https://base-ui.com" },
      { key: "motion", title: "Motion", href: "https://motion.dev" },
      { key: "tanstack", title: "TanStack", href: "https://tanstack.com" },
      { key: "expo", title: "Expo", href: "https://expo.dev" },
    ],
  },
  {
    category: "Backend",
    items: [
      { key: "nodedotjs", title: "Node.js", href: "https://nodejs.org" },
      { key: "express", title: "Express", href: "https://expressjs.com" },
      { key: "django", title: "Django", href: "https://www.djangoproject.com" },
      {
        key: "fastapi",
        title: "FastAPI",
        href: "https://fastapi.tiangolo.com",
      },
      { key: "gin", title: "Gin", href: "https://gin-gonic.com" },
      { key: "tokio", title: "Tokio", href: "https://tokio.rs" },
      { key: "actix", title: "Actix", href: "https://actix.rs" },
      { key: "graphql", title: "GraphQL", href: "https://graphql.org" },
      { key: "apachekafka", title: "Kafka", href: "https://kafka.apache.org" },
      { key: "rabbitmq", title: "RabbitMQ", href: "https://www.rabbitmq.com" },
      { key: "celery", title: "Celery", href: "https://docs.celeryq.dev" },
    ],
  },
  {
    category: "Databases",
    items: [
      {
        key: "postgresql",
        title: "PostgreSQL",
        href: "https://www.postgresql.org",
      },
      { key: "mongodb", title: "MongoDB", href: "https://www.mongodb.com" },
      { key: "redis", title: "Redis", href: "https://redis.io" },
      { key: "convex", title: "Convex", href: "https://www.convex.dev" },
      { key: "neo4j", title: "Neo4j", href: "https://neo4j.com" },
      { key: "mysql", title: "MySQL", href: "https://www.mysql.com" },
      { key: "sqlite", title: "SQLite", href: "https://www.sqlite.org" },
      {
        key: "elasticsearch",
        title: "Elasticsearch",
        href: "https://www.elastic.co/elasticsearch",
      },
      {
        key: "clickhouse",
        title: "ClickHouse",
        href: "https://clickhouse.com",
      },
      { key: "prisma", title: "Prisma", href: "https://www.prisma.io" },
      { key: "drizzle", title: "Drizzle", href: "https://orm.drizzle.team" },
      {
        key: "sqlalchemy",
        title: "SQLAlchemy",
        href: "https://www.sqlalchemy.org",
      },
    ],
  },
  {
    category: "Infrastructure",
    items: [
      { key: "docker", title: "Docker", href: "https://www.docker.com" },
      { key: "kubernetes", title: "Kubernetes", href: "https://kubernetes.io" },
      { key: "helm", title: "Helm", href: "https://helm.sh" },
      { key: "argo", title: "Argo CD", href: "https://argoproj.github.io/cd" },
      { key: "jenkins", title: "Jenkins", href: "https://www.jenkins.io" },
      {
        key: "githubactions",
        title: "GitHub Actions",
        href: "https://github.com/features/actions",
      },
      { key: "nginx", title: "NGINX", href: "https://nginx.org" },
      {
        key: "amazonwebservices",
        title: "AWS",
        href: "https://aws.amazon.com",
      },
      { key: "vercel", title: "Vercel", href: "https://vercel.com" },
      { key: "posthog", title: "PostHog", href: "https://posthog.com" },
      { key: "prometheus", title: "Prometheus", href: "https://prometheus.io" },
      { key: "grafana", title: "Grafana", href: "https://grafana.com" },
    ],
  },
  {
    category: "Package managers",
    items: [
      { key: "npm", title: "npm", href: "https://www.npmjs.com" },
      { key: "pnpm", title: "pnpm", href: "https://pnpm.io" },
      { key: "bun", title: "Bun", href: "https://bun.sh" },
      { key: "yarn", title: "Yarn", href: "https://yarnpkg.com" },
    ],
  },
]
