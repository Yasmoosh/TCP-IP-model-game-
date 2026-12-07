$port = 8935
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

$baseDir = (Get-Location).Path

# Start Chrome in background pointing to test runner
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chromePath)) {
  $chromePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
}

Start-Process -FilePath $chromePath -ArgumentList @(
  "--headless=new",
  "--disable-gpu",
  "http://localhost:$port/tests/test_runner.html"
)

$done = $false
$result = ""
$startTime = Get-Date

while (-not $done) {
  if ((Get-Date) - $startTime -gt (New-TimeSpan -Seconds 20)) {
    Write-Error "Timeout waiting for test runner report"
    break
  }

  $context = $listener.GetContext()
  $req = $context.Request
  $res = $context.Response

  $rawPath = if ($req.Url -and $req.Url.AbsolutePath) { $req.Url.AbsolutePath.TrimStart('/') } else { "" }

  if ($req.HttpMethod -eq 'POST' -and $rawPath -eq 'report') {
    $reader = New-Object System.IO.StreamReader($req.InputStream, [System.Text.Encoding]::UTF8)
    $result = $reader.ReadToEnd()
    $reader.Close()

    $buf = [System.Text.Encoding]::UTF8.GetBytes("OK")
    $res.ContentLength64 = $buf.Length
    $res.OutputStream.Write($buf, 0, $buf.Length)
    $res.Close()
    $done = $true
  } else {
    $safeRel = if ($rawPath) { $rawPath.Replace('/', '\') } else { "index.html" }
    $localPath = Join-Path $baseDir $safeRel
    if (Test-Path $localPath -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($localPath)
      $res.ContentLength64 = $bytes.Length
      if ($localPath.EndsWith(".html")) { $res.ContentType = "text/html; charset=utf-8" }
      elseif ($localPath.EndsWith(".js")) { $res.ContentType = "application/javascript; charset=utf-8" }
      elseif ($localPath.EndsWith(".css")) { $res.ContentType = "text/css; charset=utf-8" }
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
    }
    $res.Close()
  }
}

$listener.Stop()
Write-Output "`n========== TEST RESULTS FROM BROWSER RUNNER =========="
Write-Output $result
Write-Output "======================================================`n"
