$app = [System.IO.File]::ReadAllText('app.js', [System.Text.Encoding]::UTF8)
$html = [System.IO.File]::ReadAllText('index.html', [System.Text.Encoding]::UTF8)
$css = [System.IO.File]::ReadAllText('style.css', [System.Text.Encoding]::UTF8)

Write-Host "=== VERIFYING REQ 1: Difficulty box visibility on slide 3 only ==="
$hasHiddenClass = $css -match '\.hidden\s*\{\s*display:\s*none\s*!important;\s*\}'
$hasModalsDisplay = $app.Contains("this.diffBox.style.display = 'block'") -and $app.Contains("this.diffBox.style.display = 'none'")
Write-Host "CSS .hidden display:none rule: $hasHiddenClass"
Write-Host "Modals display toggle: $hasModalsDisplay"

Write-Host "`n=== VERIFYING REQ 2: Reversed navigation arrows ==="
$hasNextArrow = $html.Contains('btn-onboard-next') -and $html.Contains('הבא ◀')
$hasPrevArrow = $html.Contains('btn-onboard-prev') -and $html.Contains('▶ הקודם')
Write-Host "Next arrow reversed: $hasNextArrow"
Write-Host "Prev arrow reversed: $hasPrevArrow"

Write-Host "`n=== VERIFYING REQ 3: Clean difficulty buttons ==="
$easyHasTitle = $html -match 'id="btn-diff-easy"[^>]*>[\s\S]*?משחק קל'
$hardHasTitle = $html -match 'id="btn-diff-hard"[^>]*>[\s\S]*?משחק קשה'
$noEasyDesc = -not ($html -match 'id="btn-diff-easy"[^>]*>[\s\S]*?שלבים')
$noHardDesc = -not ($html -match 'id="btn-diff-hard"[^>]*>[\s\S]*?שלבים')
$easyClean = $easyHasTitle -and $noEasyDesc
$hardClean = $hardHasTitle -and $noHardDesc
Write-Host "Easy button clean (no stage count or descriptions): $easyClean"
Write-Host "Hard button clean (no stage count or descriptions): $hardClean"

Write-Host "`n=== VERIFYING REQ 4: Navigation button layout swap ==="
$hasNavGroup = $html.Contains('class="nav-buttons-group"') -and ($css -match '\.nav-buttons-group')
Write-Host "Nav buttons grouped and styled: $hasNavGroup"

Write-Host "`n=== VERIFYING REQ 5: Multi-table and customer scaling ==="
$has5Customers = $app.Contains('maya') -and $app.Contains('yoav') -and $app.Contains('dana') -and $app.Contains('lior') -and $app.Contains('itamar')
$hasTableScaling = $app.Contains('getTablePositions(totalStages)') -and $app.Contains('getCustomerForStage')
$hasValidXYInTables = $app.Contains('x: 89, y: 185') -and $app.Contains('x: 79, y: 170')
$hasMayaTable1 = $app.Contains("find(t => t.id === 1)") -or $app.Contains("find((t) => t.id === 1)")
Write-Host "5 distinct customers in bundle: $has5Customers"
Write-Host "Dynamic table and customer scaling in bundle: $hasTableScaling"
Write-Host "Tables have valid x, y coordinates: $hasValidXYInTables"
Write-Host "Tour targets Maya at Table 1: $hasMayaTable1"

Write-Host "`n=== VERIFYING REQ 6: Speech bubble origins ==="
$noDannyAtTable4 = -not $app.Contains("dialogs.show('דני המלצר', he.dialogues.danny_retransmit, this.stations.table4.x")
$hasDannyGateRejected = $app.Contains("danny_gate_rejected")
$noInanimateRouterBubble = -not $app.Contains("dialogs.show('נתב 1 (שער מעבר)'")
Write-Host "Danny bubble NOT at Maya's position: $noDannyAtTable4"
Write-Host "Danny has gate rejected dialogue: $hasDannyGateRejected"
Write-Host "No inanimate router speech bubbles: $noInanimateRouterBubble"

Write-Host "`n=== VERIFYING REQ 7: No stars in debrief modal ==="
$noDebriefStars = -not $html.Contains('debrief-stars')
Write-Host "Stars removed from debrief modal: $noDebriefStars"

Write-Host "`n=== VERIFYING STABILIZATION & UPGRADES ==="
$hasShiraSealSoiled = $app.Contains('shira_seal_soiled')
Write-Host "Stage 2 missing dialogue key (shira_seal_soiled) present: $hasShiraSealSoiled"

$noYouControlText = -not $app.Contains('(אתם שולטים!)')
Write-Host "No '(אתם שולטים!)' in bundle: $noYouControlText"

$hasDisplayMode = $app.Contains('DisplayModeManager') -and $app.Contains('displayMode')
Write-Host "DisplayModeManager present in bundle: $hasDisplayMode"

$hasCtrlToggle = $app.Contains('btn-toggle-display-mode') -and $html.Contains('btn-toggle-display-mode')
Write-Host "CTRL toggle button and listener present: $hasCtrlToggle"

$hasQueue = $app.Contains('this.queue') -and $app.Contains('hasActiveBubble')
Write-Host "DialogManager FIFO queue present: $hasQueue"

$hasSaboteurWaiting = $app.Contains('WAITING_DISMISS')
Write-Host "Saboteur WAITING_DISMISS state present: $hasSaboteurWaiting"

Write-Host "`n=== BRACE & BRACKET BALANCE IN APP.JS ==="
$openBrace = ($app.ToCharArray() | Where-Object { $_ -eq '{' }).Count
$closeBrace = ($app.ToCharArray() | Where-Object { $_ -eq '}' }).Count
$openParen = ($app.ToCharArray() | Where-Object { $_ -eq '(' }).Count
$closeParen = ($app.ToCharArray() | Where-Object { $_ -eq ')' }).Count
$openSquare = ($app.ToCharArray() | Where-Object { $_ -eq '[' }).Count
$closeSquare = ($app.ToCharArray() | Where-Object { $_ -eq ']' }).Count
Write-Host "Braces: $openBrace / $closeBrace (Match: $($openBrace -eq $closeBrace))"
Write-Host "Parens: $openParen / $closeParen (Match: $($openParen -eq $closeParen))"
Write-Host "Square brackets: $openSquare / $closeSquare (Match: $($openSquare -eq $closeSquare))"

if ($hasHiddenClass -and $hasModalsDisplay -and $hasNextArrow -and $hasPrevArrow -and $easyClean -and $hardClean -and $hasNavGroup -and $has5Customers -and $hasTableScaling -and $hasValidXYInTables -and $hasMayaTable1 -and $noDannyAtTable4 -and $hasDannyGateRejected -and $noInanimateRouterBubble -and $noDebriefStars -and $hasShiraSealSoiled -and $noYouControlText -and $hasDisplayMode -and $hasCtrlToggle -and $hasQueue -and $hasSaboteurWaiting -and ($openBrace -eq $closeBrace) -and ($openParen -eq $closeParen) -and ($openSquare -eq $closeSquare)) {
  Write-Host "`n>>> ALL VERIFICATION CHECKS PASSED PERFECTLY! <<<" -ForegroundColor Green
  exit 0
} else {
  Write-Host "`n>>> SOME VERIFICATION CHECKS FAILED! <<<" -ForegroundColor Red
  exit 1
}
