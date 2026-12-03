# Builds assets/templates/Circolis_DMA_Template.xlsx and Kestrel_DMA_sample_with_errors.xlsx with Excel (COM).
# Data comes from assets/dma-data.js through tools/dma-template-data.js. Run from the prototype folder:
#   node tools/dma-template-data.js > $env:TEMP\dma-tpl.json; powershell -File tools/make-dma-template.ps1 $env:TEMP\dma-tpl.json
param([string]$json)
$ErrorActionPreference = 'Stop'
$j = Get-Content -Raw -Encoding UTF8 $json | ConvertFrom-Json
$out = Join-Path (Get-Location) 'assets\templates'
$cols = $j.H.Count   # 24, A..X
function Col([int]$n) { $s = ''; while ($n -gt 0) { $m = ($n - 1) % 26; $s = [char](65 + $m) + $s; $n = [math]::Floor(($n - 1) / 26) }; $s }
$last = Col $cols

function Put($ws, [int]$r0, $rows) {
  if ($rows.Count -eq 0) { return }
  $w = 0; foreach ($r in $rows) { if ($r.Count -gt $w) { $w = $r.Count } }
  $a = New-Object 'object[,]' $rows.Count, $w
  for ($i = 0; $i -lt $rows.Count; $i++) { for ($k = 0; $k -lt $rows[$i].Count; $k++) { $v = $rows[$i][$k]
      if ($v -is [string]) { if ($v -eq '') { $v = $null } else { $v = [string]::Copy([string]$v) } } elseif ($v -is [ValueType]) { $v = [double]$v } elseif ($null -ne $v) { $v = [string]$v }
      $a[$i, $k] = $v } }
  $ws.Range($ws.Cells($r0, 1), $ws.Cells($r0 + $rows.Count - 1, $w)).Value2 = $a
}
function Borders($rng) { foreach ($b in 7, 8, 9, 10, 11, 12) { $x = $rng.Borders.Item($b); $x.LineStyle = 1; $x.Weight = 2; $x.Color = 0xBFBFBF } }
function ListV($rng, [string]$items) { $rng.Validation.Delete(); [void]$rng.Validation.Add(3, 1, 1, $items); $rng.Validation.IgnoreBlank = $true }
function NumV($rng, [int]$type, $lo, $hi, [string]$msg) { $rng.Validation.Delete(); [void]$rng.Validation.Add($type, 1, 1, "$lo", "$hi"); $rng.Validation.ErrorMessage = $msg; $rng.Validation.IgnoreBlank = $true }

# The IRO sheet: title, headers, notes, rows, formulas, dropdowns
function IroSheet($ws, [string]$title, $rows, [int]$upto) {
  $ws.Cells(1, 1).Value2 = $title; $ws.Cells(1, 1).Font.Bold = $true; $ws.Cells(1, 1).Font.Size = 13
  Put $ws 2 @(, $j.H); Put $ws 3 @(, $j.NOTES)
  $clean = @(); foreach ($r in $rows) { $c = @($r | ForEach-Object { if ($_ -eq 'F') { '' } else { $_ } }); $clean += , $c }
  Put $ws 4 $clean
  $n = [math]::Max($upto, 3 + $rows.Count)
  $ws.Range("P4:P$n").Formula = '=IF($F4="Impact",($L4+$M4+IF($J4="Negative",$N4,0))*IF($K4="Actual",5,$O4),"")'
  $ws.Range("S4:S$n").Formula = '=IF(OR($F4="Risk",$F4="Opportunity"),$Q4*$R4,"")'
  ListV $ws.Range("F4:F$n") 'Impact,Risk,Opportunity'
  ListV $ws.Range("H4:H$n") 'Short-term,Medium-term,Long-term'
  ListV $ws.Range("I4:I$n") 'Upstream,Own operations,Downstream'
  ListV $ws.Range("J4:J$n") 'Positive,Negative'
  ListV $ws.Range("K4:K$n") 'Actual,Potential'
  foreach ($c in 'L', 'M', 'N', 'Q') { NumV $ws.Range("${c}4:${c}$n") 1 0 5 'Whole number from 0 to 5.' }
  foreach ($c in 'O', 'R') { NumV $ws.Range("${c}4:${c}$n") 1 1 5 'Likelihood is a level from 1 to 5. Actual impacts count 5.' }
  foreach ($c in 'T', 'U') { NumV $ws.Range("${c}4:${c}$n") 2 0 5 'Number from 0 to 5.' }
  $h = $ws.Range("A2:${last}2"); $h.Font.Bold = $true; $h.Interior.Color = 0xEAF3E8; $h.WrapText = $true
  $nt = $ws.Range("A3:${last}3"); $nt.Font.Italic = $true; $nt.Font.Color = 0x595959; $nt.WrapText = $true
  $ws.Range("P4:P$n").Interior.Color = 0xF2F2F2; $ws.Range("S4:S$n").Interior.Color = 0xF2F2F2
  Borders $ws.Range("A1:${last}$n")
  $widths = @{ A = 13; B = 8; C = 22; D = 10; E = 26; F = 13; G = 60; H = 13; I = 17; J = 11; K = 11; L = 8; M = 8; N = 10; O = 10; P = 10; Q = 10; R = 10; S = 12; T = 12; U = 14; V = 30; W = 60; X = 10 }
  foreach ($k in $widths.Keys) { $ws.Columns($k).ColumnWidth = $widths[$k] }
  $ws.Range("G4:G$n").WrapText = $true; $ws.Range("W4:W$n").WrapText = $true
  $ws.Range("A4:${last}$n").VerticalAlignment = -4160
  $ws.Activate(); $ws.Application.ActiveWindow.SplitRow = 3; $ws.Application.ActiveWindow.SplitColumn = 0; $ws.Application.ActiveWindow.FreezePanes = $true
}

function ReadMe($ws) {
  $r = @(
    @('Circolis DMA template', ''),
    @('What it is', 'One row per impact, risk or opportunity (IRO). Circolis reads the sheet, recalculates every score and checks the rows before anything is saved.'),
    @('Impact score', '(a + b + c) x l. a = scale, b = scope, c = remediability (negative impacts only; 0 for positive impacts), l = likelihood (actual impacts count 5).'),
    @('Risk or opportunity score', 'x x y. x = magnitude of the financial effect, y = likelihood.'),
    @('Highest scores', 'Positive impact 50, negative impact 75, risk or opportunity 25.'),
    @('Thresholds', 'Set in Circolis (Prepare). Example: positive impact 35, negative impact 50, risk or opportunity 15. A score at or above its threshold is material.'),
    @('Scales', 'Scale, scope, remediability and magnitude: 0 to 5. Likelihood: levels 1 to 5 (see below). The old 0.2 to 1.0 likelihood is not accepted.'),
    @('Gross basis', 'Score each IRO before mitigation and remediation actions. You confirm this when importing.'),
    @('One dimension per row', 'Put an impact and the risk or opportunity it causes on separate rows. Do not net a positive against a negative.'),
    @('Value chain and horizon', 'Every row needs a time horizon and a value chain stage.'),
    @('Stakeholder scores', 'Average of the stakeholder groups, 0 to 5, when stakeholders take part. Circolis weights them against the company score as set in Prepare.'),
    @('Evidence file name', 'The name of the file that backs the company score. Upload the files in Circolis; they are matched to the rows by this name.'),
    @('Rationale', 'Why this score: the fact and its source, the value chain stage and time horizon, and how the score compares with the threshold. Feeds ESRS 2 IRO-1.'),
    @('Topics without IROs', 'Add a row with the topic code and a RATIONALE only, to explain why the topic is not material.'),
    @('IRO ID', 'Optional. Circolis numbers the rows (E1.1-01, E1.1-02 ...) when it is empty.'),
    @('Sheets', 'DMA Structure: the 37 ESRS subtopics, ready to fill. DMA Example: a completed example for the fictitious company Kestrel.'),
    @('', ''),
    @('Scoring levels', '')
  )
  Put $ws 1 $r
  $g = @(, @('Criterion', 'Level', 'Name', 'Meaning')); foreach ($x in $j.G) { $g += , @($x[0], $x[1], $x[2], $x[3]) }
  $g0 = $r.Count + 1; Put $ws $g0 $g
  $ws.Cells(1, 1).Font.Bold = $true; $ws.Cells(1, 1).Font.Size = 14
  $ws.Range("A2:A$($r.Count)").Font.Bold = $true; $ws.Cells($r.Count, 1).Font.Bold = $true
  $ws.Range("A${g0}:D${g0}").Font.Bold = $true; $ws.Range("A${g0}:D${g0}").Interior.Color = 0xEAF3E8
  $ws.Columns('A').ColumnWidth = 26; $ws.Columns('B').ColumnWidth = 100; $ws.Columns('C').ColumnWidth = 26; $ws.Columns('D').ColumnWidth = 80
  $ws.Range("B2:B$($r.Count)").WrapText = $true; $ws.Range("D${g0}:D$($g0 + $g.Count - 1)").WrapText = $true
  $ws.Range("A1:D$($g0 + $g.Count - 1)").VerticalAlignment = -4160
  Borders $ws.Range("A1:D$($g0 + $g.Count - 1)")
}

$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
try {
  # Template with the example
  $wb = $xl.Workbooks.Add()
  while ($wb.Worksheets.Count -lt 3) { [void]$wb.Worksheets.Add([Type]::Missing, $wb.Worksheets.Item($wb.Worksheets.Count)) }
  $s1 = $wb.Worksheets.Item(1); $s1.Name = 'Read me'
  $s2 = $wb.Worksheets.Item(2); $s2.Name = 'DMA Structure'
  $s3 = $wb.Worksheets.Item(3); $s3.Name = 'DMA Example'
  ReadMe $s1
  IroSheet $s2 'DMA Structure: one row per IRO. Add rows under each subtopic as needed.' $j.structure 300
  IroSheet $s3 'DMA Example: Kestrel (fictitious), reporting year 2028' $j.ex 0
  $s1.Activate()
  $f1 = Join-Path $out 'Circolis_DMA_Template.xlsx'
  if (Test-Path $f1) { Remove-Item $f1 -Force }
  $wb.SaveAs($f1, 51); $wb.Close($false)

  # Sample with errors (one sheet)
  $wb = $xl.Workbooks.Add()
  $s = $wb.Worksheets.Item(1); $s.Name = 'DMA Example'
  IroSheet $s 'DMA Example: Kestrel (fictitious), with five rows to correct' $j.bad 0
  $f2 = Join-Path $out 'Kestrel_DMA_sample_with_errors.xlsx'
  if (Test-Path $f2) { Remove-Item $f2 -Force }
  $wb.SaveAs($f2, 51); $wb.Close($false)
  Write-Output "saved $f1"; Write-Output "saved $f2"
} finally { $xl.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($xl) }
