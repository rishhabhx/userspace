import { PatchReview } from "@/registry/components/patch-review"

/** What an agent might propose for the retry storm in the other demos. */
const PATCH = `diff --git a/src/http/retry.ts b/src/http/retry.ts
index 3f2a1c4..8d9e0b7 100644
--- a/src/http/retry.ts
+++ b/src/http/retry.ts
@@ -1,3 +1,5 @@
+const jitter = (delay: number) => Math.random() * delay
+
 export async function retry<T>(
   fn: () => Promise<T>,
   { attempts = 5, base = 200 } = {}
@@ -16,7 +18,7 @@ export async function retry<T>(
     } catch (error) {
       if (attempt + 1 >= attempts) throw error
-      const delay = base * 2 ** attempt
+      const delay = jitter(base * 2 ** attempt)
       await sleep(delay)
     }
   }
 }
diff --git a/src/http/retry.test.ts b/src/http/retry.test.ts
new file mode 100644
index 0000000..b1c2d3e
--- /dev/null
+++ b/src/http/retry.test.ts
@@ -0,0 +1,9 @@
+import { expect, it, vi } from "vitest"
+
+import { retry } from "./retry"
+
+it("still retries with jitter", async () => {
+  vi.spyOn(Math, "random").mockReturnValue(0)
+  const fn = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue("ok")
+  await expect(retry(fn)).resolves.toBe("ok")
+})
diff --git a/src/http/backoff.ts b/src/http/backoff.ts
deleted file mode 100644
index 7a8b9c0..0000000
--- a/src/http/backoff.ts
+++ /dev/null
@@ -1,3 +0,0 @@
-// Unused since retry.ts computes its own delay.
-export const backoff = (attempt: number, base = 200) =>
-  base * 2 ** attempt
`

export default function PatchReviewDemo() {
  return (
    <PatchReview
      className="w-full max-w-2xl"
      patch={PATCH}
      defaultDecisions={{ "0:0": "accepted" }}
    />
  )
}
