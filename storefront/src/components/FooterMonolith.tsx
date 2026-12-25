export function FooterMonolith() {
  return (
    <div className="footer-monolith page-width" aria-hidden="true">
      {/* Upper-center floating basalt rock (layered behind P / T) */}
      <img
        src="/__uploads/monolith-rock-back.png"
        alt=""
        className="fm-stone fm-stone-back"
      />

      {/* Right-background stainless D-grip shovel / hoe tucked behind T / A */}
      <img
        src="/__uploads/footer-tool-shovel.png"
        alt=""
        className="fm-vtool fm-vtool-back"
      />

      {/* Wide Geometric Industrial Monolith Wordmark */}
      <div className="fm-wordmark">GUPTA</div>

      {/* Left-foreground stainless garden trowel overlapping lower G */}
      <img
        src="/__uploads/footer-tool-trowel.png"
        alt=""
        className="fm-vtool fm-vtool-trowel"
      />

      {/* Layered dark volcanic rocks framing letters */}
      <img
        src="/__uploads/monolith-rock-corner.png"
        alt=""
        className="fm-stone fm-stone-corner-left"
      />
      <img
        src="/__uploads/monolith-rock-left.png"
        alt=""
        className="fm-stone fm-stone-mid-left"
      />
      <img
        src="/__uploads/monolith-rock-right.png"
        alt=""
        className="fm-stone fm-stone-right"
      />
    </div>
  )
}
