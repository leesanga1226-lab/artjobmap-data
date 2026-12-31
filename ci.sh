#!/usr/bin/env bash
# 수집 한 번: 공고를 모아 data.json을 바꾸고 main에 저장한다.
# 공공 채널(잡알리오·나라일터·문체부)이 이 실행기에서 접속되지 않았으면 govfail=true를 남겨,
# 워크플로가 다른 실행기(다른 IP)에서 한 번 더 돌게 한다.
set -euo pipefail
npm install --no-audit --no-fund
node run.mjs
node -e "const d=require('./data.json');const f=(d.stat.errors||[]).some(e=>/^(잡알리오|나라일터|문체부)/.test(e));console.log('공공 채널 접속 실패:',f);require('fs').appendFileSync(process.env.GITHUB_OUTPUT||'/dev/null','govfail='+f+'\n')"
git config user.name "artjobmap-bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add data.json
if git diff --cached --quiet; then echo "바뀐 내용 없음"; exit 0; fi
git commit -m "공고 갱신 $(TZ=Asia/Seoul date +'%Y-%m-%d %H:%M')"
for i in 1 2 3; do git pull --rebase -q && git push && exit 0; sleep 5; done
exit 1
