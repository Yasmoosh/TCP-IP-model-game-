$files = @(
  'src/types/index.js',
  'src/locales/he.js',
  'src/audio/lofi.js',
  'src/audio/tourVoiceover.js',
  'src/simulation/displayMode.js',
  'src/simulation/packet.js',
  'src/simulation/router.js',
  'src/simulation/transport.js',
  'src/renderer/dialogs.js',
  'src/simulation/faults.js',
  'src/simulation/scenarios.js',
  'src/simulation/playerController.js',
  'src/renderer/palette.js',
  'src/renderer/tilemap.js',
  'src/renderer/sprites.js',
  'src/renderer/effects.js',
  'src/ui/hud.js',
  'src/ui/packetXray.js',
  'src/ui/modals.js',
  'src/main.js'
)

$bundle = "/**`n * Network Chef: TCP/IP Bistro | Bundled standalone application`n */`n(function() {`n'use strict';`n"

foreach ($f in $files) {
  $content = [System.IO.File]::ReadAllText($f, [System.Text.Encoding]::UTF8)
  $content = [System.Text.RegularExpressions.Regex]::Replace($content, "(?m)^import\s+.*?;?\s*$", "")
  $content = [System.Text.RegularExpressions.Regex]::Replace($content, "(?m)^export\s+(default\s+)?", "")
  $bundle += "`n// --- MODULE: $f ---`n" + $content + "`n"
}
$bundle += "`n})();`n"
[System.IO.File]::WriteAllText("app.js", $bundle, [System.Text.Encoding]::UTF8)
Write-Output "Successfully bundled into app.js ($($bundle.Length) bytes)"
