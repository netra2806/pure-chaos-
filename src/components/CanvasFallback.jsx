/**
 * Static, CSS-only stand-in used when WebGL is unavailable so the page never
 * looks broken. Purely decorative.
 */
export default function CanvasFallback() {
  return (
    <div className="canvas-fallback" role="img" aria-label="Static chrome sphere artwork">
      <div className="canvas-fallback__orb" />
      <p className="canvas-fallback__note">RENDER MODE: FLAT / WEBGL UNAVAILABLE</p>
    </div>
  )
}
