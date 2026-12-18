"""Fill missing entries. Dependency: python -m pip install pypinyin==0.55.0"""
import json
from pathlib import Path
from pypinyin import lazy_pinyin, Style

root = Path(__file__).resolve().parents[1]
read = lambda name: json.loads((root / "data" / name).read_text(encoding="utf-8"))
index = read("pinyin.json")
names = {person["name"] for person in read("students.json")}
names.update(row["name"] for row in read("results.json"))
for event in read("identity_events.json")["events"]:
    if event.get("new_student"):
        names.add(event["new_student"]["name"])
added = 0
for name in sorted(names):
    if name in index:
        continue
    index[name] = {
        "full": "".join(lazy_pinyin(name)),
        "short": "".join(lazy_pinyin(name, style=Style.FIRST_LETTER)),
    }
    added += 1
(root / "data" / "pinyin.json").write_text(
    json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
)
print(f"已补齐 {added} 个姓名的拼音索引")
