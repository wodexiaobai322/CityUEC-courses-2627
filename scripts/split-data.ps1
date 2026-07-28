[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$rawSchedulePath = Join-Path $projectRoot 'data/raw/msec4_semester_a_2026_27_courses.json'
$rawRecommendationPath = Join-Path $projectRoot 'data/raw/recommendations.js'

$schedule = Get-Content -Raw $rawSchedulePath | ConvertFrom-Json -Depth 30
$recommendationSource = Get-Content -Raw $rawRecommendationPath
$recommendationJson = $recommendationSource -replace '^window\.MSEC_RECOMMENDATIONS\s*=\s*', '' -replace ';\s*$', ''
$recommendationJson = $recommendationJson -replace '(?m)^([ \t]*)([A-Za-z0-9_]+):', '$1"$2":'
$recommendations = $recommendationJson | ConvertFrom-Json -Depth 30

$coursesDir = Join-Path $projectRoot 'data/courses'
$sectionsDir = Join-Path $projectRoot 'data/sections'
$reviewsDir = Join-Path $projectRoot 'data/reviews'
New-Item -ItemType Directory -Force -Path $coursesDir, $sectionsDir, $reviewsDir | Out-Null

$index = [ordered]@{
    programme = $schedule.programme
    semester = $schedule.semester
    schedule_as_of = $schedule.schedule_as_of
    graduation_credit_units = $schedule.graduation_credit_units
    requirement_credit_units = $schedule.requirement_credit_units
    source_url = $schedule.source_url
    notes = $schedule.notes
    courses = @($schedule.available_for_msec4 | ForEach-Object {
        [ordered]@{
            code = $_.code
            requirement_type = $_.requirement_type
            programme_title = $_.programme_title
            schedule_title = $_.schedule_title
            title_changed = $_.title_changed
            credits = $_.credits
            remarks = $_.remarks
            prerequisites = $_.prerequisites
            exclusive_course = $_.exclusive_course
            summary = $_.summary
            section_count = @($_.eligible_sections).Count
        }
    })
}
$index | ConvertTo-Json -Depth 20 | Set-Content -Encoding utf8 (Join-Path $coursesDir 'index.json')

$sources = [ordered]@{}
foreach ($source in $recommendations.sources.PSObject.Properties) {
    $sources[$source.Name] = $source.Value
}
$sources | ConvertTo-Json -Depth 20 | Set-Content -Encoding utf8 (Join-Path $projectRoot 'data/sources.json')

foreach ($course in $schedule.available_for_msec4) {
    $courseCode = $course.code
    $sections = @($course.eligible_sections)
    ConvertTo-Json -InputObject $sections -Depth 20 | Set-Content -Encoding utf8 (Join-Path $sectionsDir "$courseCode.json")
    $review = $recommendations.courses.$courseCode
    $reviewDocument = [ordered]@{
        course_code = $courseCode
        level = $review.level
        verdict = $review.verdict
        summary = $review.summary
        tags = @($review.tags)
        source_ids = @($review.sourceIds)
        last_updated = '2026-07-28'
    }
    $reviewDocument | ConvertTo-Json -Depth 20 | Set-Content -Encoding utf8 (Join-Path $reviewsDir "$courseCode.json")
}

Write-Output "Split $(@($schedule.available_for_msec4).Count) course records into data/courses, data/sections and data/reviews."
