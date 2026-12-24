#!/bin/sh
# Check one half of Psalm 119 by itself:   sh work/psalms/check-119-part.sh work/psalms/drafts/part-119a.json
# Works in a throwaway copy, so both writers can run it at once. Verses and sections the part does not hold are
# filled with stand-ins: ignore every line about them.
cd "$(dirname "$0")/../.." || exit 2
PART=${1:?part file}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
tar --exclude=.git --exclude=.claude --exclude=app/data/search --exclude=app/data/books -cf - build sources work/psalms content/psalms app/data .texts | tar -xf - -C "$T"
node -e '
const fs=require("fs");
const [part,root]=process.argv.slice(1);
const p=JSON.parse(fs.readFileSync(part));
const fill=JSON.parse(fs.readFileSync("work/psalms/drafts/psalms-3.json"));
const d=Object.assign({},fill,p,{chapter:119,verses:{}});
for(let v=1;v<=176;v++) d.verses[v]=(p.verses||{})[v]||["stand-in",[]];
fs.writeFileSync(root+"/work/psalms/drafts/psalms-119.json",JSON.stringify(d,null,1));
' "$PART" "$T" || exit 1
OWN=$(node -e 'console.log(" "+Object.keys(JSON.parse(require("fs").readFileSync(process.argv[1])).verses||{}).join(" ")+" ")' "$PART")
cd "$T" && sh build/check-draft.sh psalms 119 |
  awk -v own="$OWN" 'match($0, /119:[0-9]+/) { v = substr($0, RSTART + 4, RLENGTH - 4); if (index(own, " " v " ") == 0) next } 1'
