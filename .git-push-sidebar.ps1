$s = git status --porcelain
if ($s -ne '') {
  git add src/components/ui/sidebar.tsx
  git commit -m 'style(admin): improve sidebar menu contrast'
  git push origin HEAD
} else {
  Write-Output 'No changes to commit'
}
