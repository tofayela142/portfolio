$s = git status --porcelain
if ($s -ne '') {
  git add -A
  git commit -m 'feat(admin): add All Users page with completion %, fix Profile Editor mobile layout'
  git push origin HEAD
} else {
  Write-Output 'No changes to commit'
}
