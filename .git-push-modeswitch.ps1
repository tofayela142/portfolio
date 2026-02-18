$s = git status --porcelain
if ($s -ne '') {
  git add src/components/layout/ModeSwitch.tsx
  git commit -m 'style(admin): tone down Admin Mode button and hide on /admin'
  git push origin HEAD
} else {
  Write-Output 'No changes to commit'
}
