export function FooterMonolith() {
  return (
    <div className="footer-monolith page-width" aria-hidden="true">
      {/* Upper-center floating basalt rock (layered behind P / T) */}
      <img
        src="/__uploads/monolith-rock-back.png"
        alt=""
        className="fm-stone fm-stone-back"
      />

      {/* Right-background forged D-grip shovel tucked behind T / A */}
      <img
        src="/__uploads/monolith-tool-shovel.png"
        alt=""
        className="fm-vtool fm-vtool-back"
      />

      {/* Wide Geometric Industrial Monolith Wordmark (Orbitron 900 matching TURION aesthetic) */}
      <div className="fm-wordmark">GUPTA</div>

      {/* Left-foreground forged eye hoe overlapping G */}
      <img
        src="/__uploads/monolith-tool-hoe.png"
        alt=""
        className="fm-vtool fm-vtool-shovel"
      />

      {/* Center hero forged rail-steel pickaxe overlapping U / P */}
      <img
        src="/__uploads/monolith-tool-pickaxe.png"
        alt=""
        className="fm-vtool fm-vtool-pickaxe"
      />

      {/* Layered dark volcanic rocks overlapping & framing letters */}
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
