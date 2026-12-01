import { IsometricText } from "@/registry/components/isometric-text"

export default function IsometricTextDemo() {
  return (
    <div className="w-full max-w-md overflow-clip py-4">
      <IsometricText text="press me" guides={[0, 6]} />
    </div>
  )
}
