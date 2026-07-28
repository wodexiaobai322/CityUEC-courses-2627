[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$failures = [System.Collections.Generic.List[string]]::new()

function Assert-Check {
    param(
        [bool]$Condition,
        [string]$Message
    )

    if (-not $Condition) {
        $failures.Add($Message)
    }
}

$dataPath = Join-Path $projectRoot 'data/courses/index.json'
$sourcesPath = Join-Path $projectRoot 'data/sources.json'
$sourceReviewsDir = Join-Path $projectRoot 'data/source-reviews'
$data = Get-Content -Raw $dataPath | ConvertFrom-Json -Depth 20
$sources = Get-Content -Raw $sourcesPath | ConvertFrom-Json -Depth 20
$courses = @($data.courses)

Assert-Check ($courses.Count -eq 20) '课程目录数量不是 20 门'
Assert-Check (($courses.code | Sort-Object -Unique).Count -eq $courses.Count) '课程代码不唯一'
Assert-Check ([bool]$data.source_url) '缺少官方课表来源链接'

$validDays = @('M', 'T', 'W', 'R', 'F')
$allCrns = [System.Collections.Generic.List[string]]::new()
$sourceReviewDocuments = @{}
foreach ($sourceProperty in $sources.PSObject.Properties) {
    $sourceId = $sourceProperty.Name
    $sourceReviewPath = Join-Path $sourceReviewsDir "$sourceId.json"
    Assert-Check (Test-Path $sourceReviewPath) "来源 $sourceId 缺少课程原文摘录文件"
    if (Test-Path $sourceReviewPath) {
        $sourceReviewDocument = Get-Content -Raw $sourceReviewPath | ConvertFrom-Json -Depth 20
        Assert-Check ($sourceReviewDocument.source_id -eq $sourceId) "来源 $sourceId 的摘录文件 source_id 不一致"
        $sourceReviewDocuments[$sourceId] = $sourceReviewDocument
    }
}

foreach ($course in $courses) {
    $sectionPath = Join-Path $projectRoot "data/sections/$($course.code).json"
    $reviewPath = Join-Path $projectRoot "data/reviews/$($course.code).json"
    Assert-Check (Test-Path $sectionPath) "$($course.code) 缺少独立班次文件"
    Assert-Check (Test-Path $reviewPath) "$($course.code) 缺少独立评价文件"
    Assert-Check (@('core', 'elective') -contains $course.requirement_type) "$($course.code) 的课程类型必须是 core 或 elective"
    $sectionJson = Get-Content -Raw $sectionPath
    Assert-Check ($sectionJson.TrimStart().StartsWith('[')) "$($course.code) 班次文件根节点必须是数组"
    $sections = @($sectionJson | ConvertFrom-Json -Depth 20)
    $review = Get-Content -Raw $reviewPath | ConvertFrom-Json -Depth 20
    Assert-Check ($review.course_code -eq $course.code) "$($course.code) 评价文件课号不一致"
    foreach ($sourceId in @($review.source_ids)) {
        Assert-Check ($null -ne $sources.PSObject.Properties[$sourceId]) "$($course.code) 引用了不存在的来源 $sourceId"
        $sourceReviewDocument = $sourceReviewDocuments[$sourceId]
        $courseReviewProperty = if ($null -ne $sourceReviewDocument) {
            $sourceReviewDocument.course_reviews.PSObject.Properties[$course.code]
        } else {
            $null
        }
        Assert-Check ($null -ne $courseReviewProperty -and [bool]$courseReviewProperty.Value) "$($course.code) 在来源 $sourceId 中缺少对应的原文摘录"
    }
    Assert-Check (($sections | Where-Object { [int]$_.credits -gt 0 }).Count -gt 0) "$($course.code) 缺少主课班次"

    foreach ($section in $sections) {
        Assert-Check ($validDays -contains $section.day) "$($course.code) $($section.section) 的星期字段无效"
        Assert-Check ($section.time -match '^\d{2}:\d{2} - \d{2}:\d{2}$') "$($course.code) $($section.section) 的时间格式无效"
        Assert-Check ([bool]$section.crn) "$($course.code) $($section.section) 缺少 CRN"
        $allCrns.Add([string]$section.crn)
    }
}
Assert-Check (($allCrns | Sort-Object -Unique).Count -eq $allCrns.Count) 'CRN 在可选班次中不唯一'
Assert-Check ($allCrns.Count -eq 50) '班次总数不是 50'
Assert-Check (Test-Path $sourcesPath) '缺少独立来源文件 data/sources.json'

$htmlFiles = @('index.html', 'courses.html', 'course.html')
foreach ($htmlFile in $htmlFiles) {
    $htmlPath = Join-Path $projectRoot $htmlFile
    $html = Get-Content -Raw $htmlPath
    Assert-Check ($html -match '<html lang="zh-CN">') "$htmlFile 缺少中文语言声明"
    Assert-Check ($html -match 'name="viewport"') "$htmlFile 缺少响应式 viewport"

    $localRefs = [regex]::Matches($html, '(?:src|href)="((?:assets|data)/[^"]+)"')
    foreach ($match in $localRefs) {
        $localPath = $match.Groups[1].Value.Split('?')[0]
        $target = Join-Path $projectRoot $localPath
        Assert-Check (Test-Path $target) "$htmlFile 引用了不存在的文件：$($match.Groups[1].Value)"
    }
}

Assert-Check (Test-Path (Join-Path $projectRoot '.github/workflows/pages.yml')) '缺少 GitHub Pages 部署工作流'
Assert-Check (Test-Path (Join-Path $projectRoot 'data/raw/choice.txt')) '缺少原始 choice.txt 副本'

$plannerScript = Get-Content -Raw (Join-Path $projectRoot 'assets/planner.js')
$plannerHtml = Get-Content -Raw (Join-Path $projectRoot 'index.html')
$courseScript = Get-Content -Raw (Join-Path $projectRoot 'assets/course.js')
$styles = Get-Content -Raw (Join-Path $projectRoot 'assets/styles.css')
Assert-Check ($plannerScript -match 'class="course-preview"') '左侧课程缺少悬停预览内容'
Assert-Check ($plannerScript -match 'class="event-overlay-actions"') '右侧课表缺少悬停操作层'
Assert-Check ($plannerScript -match 'data-event-remove=') '右侧课表缺少单课删除入口'
Assert-Check ($plannerScript -notmatch 'data-remove=') '左侧已选面板不应包含删除入口'
Assert-Check ($plannerHtml -match 'data-day-filter="M"' -and $plannerHtml -match 'data-day-filter="F"') '左侧缺少完整的星期筛选控件'
Assert-Check ($plannerScript -match 'primaryDays\.includes\(activeDay\)') '星期筛选未覆盖课程的全部主课班次'
Assert-Check ($plannerScript -match 'primaries\.map\(\(item\) =>') '课程行未保留全部可选日期显示'
Assert-Check ($plannerHtml -match 'id="core-count"' -and $plannerHtml -match 'id="elective-count"' -and $plannerHtml -match 'id="selected-count"') '课表顶部缺少必修、选修或总课程统计'
Assert-Check ($plannerScript -match 'course\.requirement_type === "core"' -and $plannerScript -match 'course\.requirement_type === "elective"') '课表统计未按必修和选修分别计算'
Assert-Check ($plannerHtml -match 'assets/planner\.js\?v=[0-9]+' -and $plannerHtml -match 'assets/styles\.css\?v=[0-9]+') '课表静态资源缺少缓存版本号'
Assert-Check ($styles -match '(?s)\.course-sidebar\s*\{[^}]*display:\s*flex[^}]*overflow:\s*hidden' -and $styles -match '(?s)\.sidebar-panel:not\(\[hidden\]\)\s*\{[^}]*flex:\s*1 1 0[^}]*overflow:\s*hidden') '左侧课程面板未限制在课表高度内'
Assert-Check ($styles -match '(?s)\.course-list,\s*\.selected-list\s*\{[^}]*height:\s*0[^}]*flex:\s*1 1 0') '浏览课程和已选列表未在固定侧栏内滚动'
Assert-Check ($courseScript -match 'data/source-reviews/' -or (Get-Content -Raw (Join-Path $projectRoot 'assets/shared.js')) -match 'data/source-reviews/') '课程详情未加载来源原文摘录'
Assert-Check ($courseScript.IndexOf('<h2>可选班次</h2>') -lt $courseScript.IndexOf('<h2>原始来源与评价原文</h2>')) '原始来源板块必须位于可选班次下方'
Assert-Check ($courseScript -match 'source\.review') '学生来源未展示课程对应的原文摘录'

if ($failures.Count -gt 0) {
    $failures | ForEach-Object { Write-Error $_ }
    exit 1
}

Write-Output "Validation passed: $($courses.Count) courses, $($allCrns.Count) sections, $($htmlFiles.Count) pages."
