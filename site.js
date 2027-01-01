function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getPlayerNameClass(sid, rating, studentsById) {
  var person = studentsById && studentsById[String(sid || "")];
  if (person && person.name_color === "pink") return "name-pink";
  return rating >= 4 ? "rl-" + rating : "rl-default";
}

function getAwardLevel(award) {
  const text = normalize(award);
  if (/一等奖|一级|一等|gold|first|金奖/.test(text)) return 1;
  if (/二等奖|二级|二等|silver|second|银奖|银牌/.test(text)) return 2;
  if (/三等奖|三级|三等|bronze|third|铜奖|铜牌/.test(text)) return 3;
  return 0;
}

// 把奖项归到"金/银/铜"3 档(NOI/APIO/WC 用金/银/铜,市赛/NOIP/CSP-S 用一/二/三等 → 类比金/银/铜)
// 把奖项归到 3 档(gold/silver/bronze)。type 决定按"金/银/铜"还是"一/二/三等"识别:
//   NOI / APIO / WC  -> 用金/银/铜正则
//   其他(市赛/CSP/NOIP/省选) -> 用一/二/三等正则
function getMedalLevel(award, type) {
  const text = normalize(award);
  var useMedal = type === "NOI" || type === "APIO" || type === "WC";
  if (useMedal) {
    if (/金牌|金奖|gold/.test(text)) return "gold";
    if (/银牌|银奖|silver/.test(text)) return "silver";
    if (/铜牌|铜奖|bronze/.test(text)) return "bronze";
  } else {
    if (/一等奖|一级|一等|first/.test(text)) return "gold";
    if (/二等奖|二级|二等|second/.test(text)) return "silver";
    if (/三等奖|三级|三等|third/.test(text)) return "bronze";
  }
  return null;
}

function getContestWeight(contest) {
  if (contest.indexOf("省选") >= 0) return 0;
  if (contest.indexOf("APIO") >= 0 || contest.indexOf("WC") >= 0) return 0.8;
  if (contest.indexOf("NOIP") >= 0) return 0.6;
  if (contest.indexOf("NOI") >= 0) return 1.0;
  if (contest.indexOf("CSP-S") >= 0) return 0.5;
  if (contest.indexOf("CSP-J") >= 0) return 0.4;
  if (contest.indexOf("市赛初中组") >= 0) return 0.35;
  if (contest.indexOf("市赛小学组") >= 0) return 0.3;
  return 0;
}

function getRatingLevel(row, allRows) {
  var contest = String(row.contest || "");
  var award = String(row.award || "");
  var rank = Number(row.rank || 99999);
  var isPrimary = contest.indexOf("小学组") >= 0;
  var isMiddle = contest.indexOf("初中组") >= 0;
  var isAPIO = contest.indexOf("APIO") >= 0;
  var isNOI = contest.indexOf("NOI") >= 0 && contest.indexOf("NOIP") < 0;
  var isWC = contest.indexOf("WC") >= 0 || /冬季/.test(contest);
  var isCSP = contest.indexOf("CSP") >= 0;
  var isNOIP = contest.indexOf("NOIP") >= 0;
  if (isAPIO || isWC) {
    if (/金牌/.test(award)) return 9;
    if (/银牌/.test(award)) return 8;
    if (/铜牌/.test(award)) return 7;
  }
  if (isNOI) {
    if (/金牌/.test(award)) return 10;
    if (/银牌/.test(award)) return 9;
    if (/铜牌/.test(award)) return 8;
  }
   if (isCSP) {
      if (contest.indexOf("CSP-J") >= 0) {
        if (rank <= 20) return 5;
        if (/一等奖|一级/.test(award)) return 4;
        if (/二等奖|二级/.test(award)) return 3;
        if (/三等奖|三级/.test(award)) return 2;
      } else {
        if (rank <= 20) return 6;
        if (/一等奖|一级/.test(award)) return 5;
        if (/二等奖|二级/.test(award)) return 4;
        if (/三等奖|三级/.test(award)) return 3;
      }
   }
  if (isNOIP) {
    if (rank <= 20 && /一等奖/.test(award)) return 7;
    if (/一等奖/.test(award)) return 6;
    if (/二等奖/.test(award)) return 5;
    if (/三等奖/.test(award)) return 4;
  }
  var isProv = contest.indexOf("省选") >= 0;
  if (isProv) {
    if (/A队/.test(award)) return 9;
    if (/B队/.test(award)) return 8;
    if (/E队/.test(award)) return 8;
    if (!award && allRows) {
      var lastBRank = 0;
      for (var ri = 0; ri < allRows.length; ri++) {
        var rr = allRows[ri];
        if (rr.contest === contest && /B队/.test(rr.award)) {
          if (Number(rr.rank) > lastBRank) lastBRank = Number(rr.rank);
        }
      }
      if (rank < lastBRank) return 8;
    }
    return 7;
  }
  if (isPrimary) {
    if (rank <= 20) return 4;
    if (/一等奖/.test(award)) return 3;
    if (/二等奖/.test(award)) return 2;
    if (/三等奖/.test(award)) return 1;
  }
  if (isMiddle) {
    if (rank <= 20) return 5;
    if (/一等奖/.test(award)) return 4;
    if (/二等奖/.test(award)) return 3;
    if (/三等奖/.test(award)) return 2;
  }
  return 0;
}


var contestPriorityRules = null;

function getContestPriority(contest) {
  if (contestPriorityRules) {
    for (var i = 0; i < contestPriorityRules.length; i++) {
      if (contest.indexOf(contestPriorityRules[i].pattern) >= 0) {
        return contestPriorityRules[i].priority;
      }
    }
  }
  return 999;
 }
 
 function contestNameOf(row) {
  return String(row?.contest ?? row?.contestName ?? row?.match ?? "").trim();
}

function setActiveNav() {
  const page = document.body.dataset.page;
  const navKey = page === "contest-detail" ? "contests" : page === "player-detail" ? "players" : page === "school-detail" ? "schools" : page;
  document.querySelectorAll("[data-nav]").forEach((item) => {
    item.classList.toggle("active", item.dataset.nav === navKey);
  });
}

function renderEmpty(tbody, colspan, text) {
  tbody.innerHTML = "<tr><td class=\"empty\" colspan=\"" + colspan + "\">" + escapeHtml(text) + "</td></tr>";
}

async function loadResults() {
  const response = await fetch("./data/results.json");
  if (!response.ok) throw new Error("Load results.json failed: " + response.status);
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

async function loadSchoolTeams() {
  try {
    const response = await fetch("./data/school_teams.json");
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function loadAnnouncements() {
  try {
    const response = await fetch("./data/announcements/index.json");
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

// 学校名别名表:把 data/school_aliases.json 里写的别名都映射到规范名
// 例:{"安徽省合肥市第四十五中学": "合肥市第四十五中学"}
async function loadSchoolAliases() {
  try {
    const response = await fetch("./data/school_aliases.json");
    if (!response.ok) return {};
    const data = await response.json();
    return (data && typeof data === "object" && !Array.isArray(data)) ? data : {};
  } catch {
    return {};
  }
}

function applySchoolAliases(rows, aliases) {
  if (!aliases || !Object.keys(aliases).length) return rows;
  // 把 alias key 转成 normalize 后的小写,做大小写不敏感匹配
  var normMap = {};
  Object.keys(aliases).forEach(function(k) {
    normMap[normalize(k)] = aliases[k];
  });
  rows.forEach(function(r) {
    if (!r.school) return;
    var norm = normalize(r.school);
    if (normMap[norm]) r.school = normMap[norm];
  });
  return rows;
}

// 加载 students.json(每个学生唯一 sid + 三个学校字段),返回 { byId, list } 两个结构
async function loadStudents() {
  try {
    const r = await fetch("./data/students.json", { cache: "no-cache" });
    if (!r.ok) return { byId: {}, list: [] };
    const list = await r.json();
    if (!Array.isArray(list)) return { byId: {}, list: [] };
    var byId = {};
    list.forEach(function(s) { if (s && s.id) byId[s.id] = s; });
    return { byId: byId, list: list };
  } catch {
    return { byId: {}, list: [] };
  }
}

// 给定一个学生对象,挑一个最"代表性"的学校作为选手列表里的显示用(优先 high > middle > primary)
function pickDisplaySchool(stu, level, fallbackSchool) {
  if (!stu) return "";
  if (level === "primary") return stu.primary_school || fallbackSchool || "";
  if (level === "middle") return stu.middle_school || fallbackSchool || "";
  return stu.high_school || stu.middle_school || stu.primary_school || stu.display_school || fallbackSchool || "";
}

function buildPlayerStats(rows, studentsById, level) {
  var map = new Map();
  var contestCounts = {};
  rows.forEach(function(row) {
    var cc = String(row.contest || "").trim();
    if (cc) { if (!contestCounts[cc]) contestCounts[cc] = 0; contestCounts[cc]++; }
  });
  rows.forEach(function(row) {
    var sid = String(row.student_id || "");
    if (!sid) return;
    var stu = (studentsById && studentsById[sid]) || null;
    if (!stu) return;
    // 按 level 过滤
    if (level && level !== "all") {
      var c = String(row.contest || "");
      if (level === "primary" && c.indexOf("小学") < 0) return;
      if (level === "middle" && c.indexOf("初中") < 0 && c.indexOf("中学") < 0) return;
    }
    if (!map.has(sid)) {
      map.set(sid, {
        sid: sid,
        name: stu.name,
        school: pickDisplaySchool(stu, level, row.school),
        primary_school: stu.primary_school || "",
        middle_school: stu.middle_school || "",
        high_school: stu.high_school || "",
        first: 0, second: 0, third: 0, total: 0,
        score: 0, maxScore: 0, rating: 0
      });
    }
    const item = map.get(sid);
    // 这里保留当前列表学段的评级；姓名颜色在渲染时统一读取全部历史最高评级。
    const rlv = getRatingLevel(row, rows);
    if (rlv > item.rating) item.rating = rlv;

    var w = getContestWeight(String(row.contest || '').trim());
    if (w > 0) {
      var rk = Number(row.rank || 0);
      var tp = contestCounts[String(row.contest || '').trim()] || 0;
      if (rk > 0 && tp > 0) {
        var sc = Math.round(100 * (2 - Math.sqrt(rk / tp)) * w);
        item.score = (item.score || 0) + sc;
        if (sc > (item.maxScore || 0)) item.maxScore = sc;
      }
    }

    // Skip CCF competitions from award counting
    if (row.contest && row.contest.indexOf('年合肥市赛') < 0) return;
    const lv = getAwardLevel(row.award);
    if (lv === 1) item.first += 1;
    if (lv === 2) item.second += 1;
    if (lv === 3) item.third += 1;
    item.total += 1;
  });
  return [...map.values()].sort(function(a, b) {
    if ((b.rating || 0) !== (a.rating || 0)) return (b.rating || 0) - (a.rating || 0);
    if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
    if (b.first !== a.first) return b.first - a.first;
    if (b.second !== a.second) return b.second - a.second;
    if (b.third !== a.third) return b.third - a.third;
    return a.name.localeCompare(b.name, "zh-CN");
  });
}

function buildContestStats(rows) {
  const map = new Map();
  rows.forEach(function(row) {
    var key = contestNameOf(row);
    if (!key) return;
    if (!map.has(key)) map.set(key, { name: key, first: 0, second: 0, third: 0, total: 0 });
    var item = map.get(key);
    var lv = getAwardLevel(row.award);
    if (lv === 1) item.first += 1;
    if (lv === 2) item.second += 1;
    if (lv === 3) item.third += 1;
    item.total += 1;
  });
  return [...map.values()].sort(function(a, b) {
    var oa = getContestPriority(a.name);
    var ob = getContestPriority(b.name);
    if (oa !== ob) return oa - ob;
    var ma = a.name.match(/\d{4}/);
    var mb = b.name.match(/\d{4}/);
    var yearA = parseInt(ma ? ma[0] : "0", 10) || 0;
    var yearB = parseInt(mb ? mb[0] : "0", 10) || 0;
    if (yearB !== yearA) return yearB - yearA;
    return a.name.localeCompare(b.name, "zh-CN");
  });
}

function getSchoolLevel(school) {
  var s = normalize(school);
  // 高中白名单
  var highSchools = [
    "合肥市第一中学",
    "合肥市第四中学",
    "合肥市第六中学",
    "合肥市第八中学",
    "合肥一六八中学"
  ];
  for (var hi = 0; hi < highSchools.length; hi++) {
    if (s === normalize(highSchools[hi])) return "high";
  }
  if (s.indexOf("中学") !== -1 || s.indexOf("初中") !== -1 || s.indexOf("中") !== -1 && (s.indexOf("一中") !== -1 || s.indexOf("二中") !== -1 || s.indexOf("三中") !== -1 || s.indexOf("四中") !== -1 || s.indexOf("五中") !== -1 || s.indexOf("六中") !== -1 || s.indexOf("七中") !== -1 || s.indexOf("八中") !== -1 || s.indexOf("九中") !== -1 || s.indexOf("十中") !== -1)) {
    return "middle";
  }
  if (s.indexOf("小学") !== -1) {
    return "primary";
  }
  if (s.indexOf("学校") !== -1) {
    if (s.indexOf("实验") !== -1) return "middle";
    return "primary";
  }
  return "primary";
}

function buildSchoolStats(rows, teamRows) {
  var map = new Map();
  // 高中白名单(强制归 high,即该校学生在 results.json 里只有 CCF 比赛也能出现在高中 tab)
  var highWhiteList = [
    "合肥市第一中学",
    "合肥市第四中学",
    "合肥市第六中学", "合肥市第八中学", "合肥一六八中学"
  ];
  // 预先 seed 高中条目
  highWhiteList.concat(["中国科学技术大学附属中学"]).forEach(function(s) {
    map.set(s + "__high", { school: s, level: "high", teamFirst: 0, teamSecond: 0, teamThird: 0, first: 0, second: 0, third: 0, total: 0 });
  });

  rows.forEach(function(row) {
    var school = String(row.school || "");
    if (!school) return;
    var c = String(row.contest || "").trim();
    if (c && c.indexOf("年合肥市赛") < 0) return;
    // 高中白名单:这些校的记录全部归 high(即使 contest 是市赛初中组,历史上有初中部也算高中)
    var isHigh = false;
    for (var hi = 0; hi < highWhiteList.length; hi++) {
      if (school === highWhiteList[hi]) { isHigh = true; break; }
    }
    var level;
    if (isHigh) {
      level = "high";
    } else {
      level = c.indexOf("小学") >= 0 ? "primary" : c.indexOf("初中") >= 0 ? "middle" : getSchoolLevel(school);
    }
    var key = school + "__" + level;
    if (!map.has(key)) {
      map.set(key, { school: school, level: level, teamFirst: 0, teamSecond: 0, teamThird: 0, first: 0, second: 0, third: 0, total: 0 });
    }
    var item = map.get(key);
    var lv = getAwardLevel(row.award);
    if (lv === 1) item.first += 1;
    if (lv === 2) item.second += 1;
    if (lv === 3) item.third += 1;
    item.total += 1;
  });
  teamRows.forEach(function(row) {
    var school = String(row.school || "");
    if (!school) return;
    var teamLevel = String(row.level || "both");
    map.forEach(function(item, key) {
      if (key.indexOf(school + "__") === 0 && (teamLevel === "both" || item.level === teamLevel)) {
        item.teamFirst += Number(row.teamFirst || 0);
        item.teamSecond += Number(row.teamSecond || 0);
        item.teamThird += Number(row.teamThird || 0);
      }
    });
    var found = false;
    map.forEach(function(item, key) { if (key.indexOf(school + "__") === 0 && (teamLevel === "both" || item.level === teamLevel)) found = true; });
    if (!found) {
      if (teamLevel === "both" || teamLevel === "primary") {
        map.set(school + "__primary", { school: school, level: "primary", teamFirst: Number(row.teamFirst || 0), teamSecond: Number(row.teamSecond || 0), teamThird: Number(row.teamThird || 0), first: 0, second: 0, third: 0, total: 0 });
      }
      if (teamLevel === "both" || teamLevel === "middle") {
        map.set(school + "__middle", { school: school, level: "middle", teamFirst: Number(row.teamFirst || 0), teamSecond: Number(row.teamSecond || 0), teamThird: Number(row.teamThird || 0), first: 0, second: 0, third: 0, total: 0 });
      }
    }
  });
  return [...map.values()].sort(function(a, b) {
    if (b.teamFirst !== a.teamFirst) return b.teamFirst - a.teamFirst;
    if (b.teamSecond !== a.teamSecond) return b.teamSecond - a.teamSecond;
    if (b.teamThird !== a.teamThird) return b.teamThird - a.teamThird;
    if (b.first !== a.first) return b.first - a.first;
    if (b.second !== a.second) return b.second - a.second;
    if (b.third !== a.third) return b.third - a.third;
    return a.school.localeCompare(b.school, "zh-CN");
  });
}

// ===== Calendar =====
function renderCalendar() {
  var container = document.getElementById("calendarDays");
  if (!container) return;
  var now = new Date();
  var year = now.getFullYear();
  var month = now.getMonth();
  var today = now.getDate();

  var firstDay = new Date(year, month, 1).getDay();
  var daysInMonth = new Date(year, month + 1, 0).getDate();
  var daysInPrev = new Date(year, month, 0).getDate();

  var label = document.querySelector(".calendar-month-label");
  if (label) label.textContent = year + " 年 " + (month + 1) + " 月";

  var cells = "";
  for (var i = 0; i < firstDay; i++) {
    cells += '<span class="calendar-day other-month">' + (daysInPrev - firstDay + i + 1) + '</span>';
  }
  for (var d = 1; d <= daysInMonth; d++) {
    cells += '<span class="calendar-day' + (d === today ? " today" : "") + '">' + d + '</span>';
  }
  var remaining = 42 - (firstDay + daysInMonth);
  for (var r = 1; r <= remaining && r <= 14; r++) {
    cells += '<span class="calendar-day other-month">' + r + '</span>';
  }
  container.innerHTML = cells;
}

// ===== Homepage =====
function renderHome(rows, teamRows, announcements, studentsById) {
  var summary = document.getElementById("homeSummary");
  var rankBody = document.getElementById("homeSchoolRankBody");
  if (!rankBody) return;

  var players = buildPlayerStats(rows, studentsById);
  var contests = buildContestStats(rows);
  var schools = buildSchoolStats(rows, teamRows);

  // Stats cards
  var elStudents = document.getElementById("statStudents");
  var elSchools = document.getElementById("statSchools");
  var elContests = document.getElementById("statContests");
  if (elStudents) elStudents.textContent = players.length;
  if (elSchools) elSchools.textContent = schools.length;
  if (elContests) elContests.textContent = contests.length;

  // Notices
  var noticeList = document.getElementById("noticeList");
  if (noticeList && announcements && announcements.length) {
    noticeList.innerHTML = announcements.slice(0, 5).map(function(a) {
      var dateStr = a.date ? '<span class="notice-date">' + escapeHtml(a.date) + '</span>' : "";
      var summary = a.summary ? escapeHtml(a.summary) : "";
      return '<div class="notice-item"><div class="notice-title"><a class="notice-link" href="./hfoi-announcement-detail?id=' + encodeURIComponent(a.id) + '">' + escapeHtml(a.title) + '</a></div>' + dateStr + '<p class="notice-content">' + summary + '</p></div>';
    }).join("");
  }

  // Calendar
  renderCalendar();

  // Tab switching
  var currentLevel = "primary";
  var tabGroup = document.getElementById("schoolTabGroup");
  if (tabGroup) {
    tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentLevel = btn.getAttribute("data-level");
        paintSchools(currentLevel);
      });
    });
  }

  function paintSchools(level) {
    var filtered = schools.filter(function(s) { return s.level === level; }); var list = filtered.slice(0, 10);
    if (!list.length) {
      renderEmpty(rankBody, 9, "暂无数据");
      if (summary) summary.textContent = "共 0 所学校";
      return;
    }
    rankBody.innerHTML = list.map(function(row, idx) {
      return '<tr><td>' + (idx + 1) + '</td><td><a class="table-link" href="./hfoi-school-detail?school=' + encodeURIComponent(row.school) + '">' + escapeHtml(row.school) + '</a></td><td>' + row.teamFirst + '</td><td>' + row.teamSecond + '</td><td>' + row.teamThird + '</td><td>' + row.first + '</td><td>' + row.second + '</td><td>' + row.third + '</td><td>' + (row.first + row.second + row.third) + '</td></tr>';
    }).join("");
    if (summary) summary.textContent = "共 " + list.length + " 所学校";
  }

  paintSchools(currentLevel);
}

// ===== Players Page =====
function renderPlayers(rows, studentsById, pinyin) {
  var input = document.getElementById("playerSearchInput");
  var summary = document.getElementById("playersSummary");
  var tbody = document.getElementById("playersBody");
  var pagination = document.getElementById("playersPagination");
  var tableWrap = document.getElementById("playersTableWrap");
  var tabGroup = document.getElementById("playerTabGroup");
  if (!input || !summary || !tbody) return;

  var PAGE_SIZE = 50;
  var currentLevel = "all";
  var currentRows = rows;
  var currentList = [];
  var sortField = "rating";
  var sortDir = -1;
  var sortFieldMap = {"一等奖":"first","二等奖":"second","三等奖":"third","总计":"total","评级":"rating","评分":"score"};
  var playerStatsCache = {};
  var playerSearchCache = {};
  var historicalRatingBySid = {};

  function filterByLevel(level, data) {
    if (level === "all") return data;
    var isPrimary = level === "primary";
    return data.filter(function(r) {
      var c = String(r.contest || "").trim();
      return isPrimary ? c.indexOf("小学") >= 0 : c.indexOf("初中") >= 0;
    });
  }

  function getCachedPlayers(level) {
    if (playerStatsCache[level]) return playerStatsCache[level];
    // 小学、初中列表的评级及姓名颜色都使用选手全部历史中的最高评级。
    if (level !== "all") getCachedPlayers("all");
    var stats = buildPlayerStats(rows, studentsById, level);
    var searchPartsBySid = {};
    filterByLevel(level, rows).forEach(function(row) {
      var sid = String(row.student_id || "");
      if (!sid) return;
      if (!searchPartsBySid[sid]) searchPartsBySid[sid] = [];
      searchPartsBySid[sid].push(row.name, row.original_name || "", row.school);
    });
    stats.forEach(function(item) {
      var stu = (studentsById && studentsById[item.sid]) || {};
      var parts = searchPartsBySid[item.sid] || [];
      parts.push(item.name, item.school);
      if (level === "primary") parts.push(stu.primary_school || "");
      else if (level === "middle") parts.push(stu.middle_school || "");
      else parts.push(stu.primary_school || "", stu.middle_school || "", stu.high_school || "");
      if (pinyin && pinyin[item.name]) parts.push(pinyin[item.name].full || "", pinyin[item.name].short || "");
      playerSearchCache[level + "|" + item.sid] = normalize(parts.join(" "));
      if (level === "all") historicalRatingBySid[item.sid] = item.rating || 0;
      else if (historicalRatingBySid[item.sid] != null) item.rating = historicalRatingBySid[item.sid];
    });
    playerStatsCache[level] = stats;
    return stats;
  }

  function paint(list, page) {
    var keyword = normalize(input.value);

    if (tableWrap) tableWrap.style.display = "";
    if (pagination) pagination.style.display = "";

    currentList = list;
    if (!page || page < 1) page = 1;
    var totalPages = Math.ceil(list.length / PAGE_SIZE) || 1;
    if (page > totalPages) page = totalPages;
    var start = (page - 1) * PAGE_SIZE;
    var end = Math.min(start + PAGE_SIZE, list.length);
    var pageItems = list.slice(start, end);
    if (!list.length) {
      renderEmpty(tbody, 8, "No matched players");
      summary.textContent = "共 0 名选手";
      if (pagination) pagination.innerHTML = "";
      return;
    }
    tbody.innerHTML = pageItems.map(function(row, idx) {
      var rank = start + idx + 1;
      var rl1 = " " + getPlayerNameClass(row.sid, row.rating, studentsById);
      return "<tr><td>" + rank + "</td><td>" + "<a class=\"table-link" + rl1 + "\" href=\"./hfoi-player-detail?sid=" + encodeURIComponent(row.sid) + "\">" + escapeHtml(row.name) + "</a></td><td><a class=\"table-link\" href=\"./hfoi-school-detail?school=" + encodeURIComponent(row.school) + "\">" + escapeHtml(row.school) + "</a></td><td>" + row.first + "</td><td>" + row.second + "</td><td>" + row.third + "</td><td>" + row.total + "</td><td>" + String(row.rating || 0) + "</td><td>" + (Math.max(0,row.score)||0) + "</td></tr>";
    }).join("");
    summary.textContent = "第 " + page + " / " + totalPages + " 页 | 共 " + list.length + " 名选手";
    if (pagination) {
      var html = "";
      if (page > 1) html += "<button class=\"page-btn\" data-page=\"" + (page - 1) + "\">上一页</button>";
      for (var p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) {
        html += "<button class=\"page-btn" + (p === page ? " active" : "") + "\" data-page=\"" + p + "\">" + p + "</button>";
      }
      if (page < totalPages) html += "<button class=\"page-btn\" data-page=\"" + (page + 1) + "\">下一页</button>";
      pagination.innerHTML = html;
      pagination.querySelectorAll(".page-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var p = parseInt(this.getAttribute("data-page"));
          paint(currentList, p);
        });
      });
    }
  }

  function refresh() {
    var keyword = normalize(input.value);
    var baseList = getCachedPlayers(currentLevel);
    var _sr = keyword ? baseList.filter(function(item) {
      return (playerSearchCache[currentLevel + "|" + item.sid] || "").indexOf(keyword) !== -1;
    }) : baseList.slice();
    
    if (sortField && _sr && _sr.length) {
      _sr.sort(function(a, b) {
        var va = Number(a[sortField] || 0);
        var vb = Number(b[sortField] || 0);
        return (va - vb) * sortDir || (sortField === "rating" ? (b.score || 0) - (a.score || 0) : 0);
      });
    }
    paint(_sr, 1);
  }

  if (tabGroup) {
    tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentLevel = btn.getAttribute("data-level");
        input.value = "";
        refresh();
      });
    });
  }

  var pendingSearchFrame = 0;
  input.addEventListener("input", function() {
    if (pendingSearchFrame) cancelAnimationFrame(pendingSearchFrame);
    pendingSearchFrame = requestAnimationFrame(function() {
      pendingSearchFrame = 0;
      refresh();
    });
  });
  

  // Add sort click handlers
  var thead = document.querySelector("#playersTableWrap table thead");
  if (thead) {
    thead.querySelectorAll("th").forEach(function(th) {
      var field = sortFieldMap[th.textContent.trim()];
      if (field) {
        th.style.cursor = "pointer";
        th.title = "点击排序";
        th.addEventListener("click", function() {
          if (sortField === field) sortDir = -sortDir;
          else { sortField = field; sortDir = -1; }
          thead.querySelectorAll("th").forEach(function(t) { t.classList.remove("sort-asc", "sort-desc"); });
          th.classList.add(sortDir === 1 ? "sort-asc" : "sort-desc");
          refresh();
        });
      }
    });
  }
  
  // Set initial sort indicator
  if (thead && sortField) {
    thead.querySelectorAll("th").forEach(function(th) {
      if (sortFieldMap[th.textContent.trim()] === sortField) {
        th.classList.add("sort-desc");
      }
    });
  }
  refresh();
}
// ===== Schools Page =====
function renderSchools(rows, teamRows) {
  var input = document.getElementById("schoolSearchInput");
  var summary = document.getElementById("schoolsSummary");
  var tbody = document.getElementById("schoolsBody");
  var pagination = document.getElementById("schoolsPagination");
  var tabGroup = document.getElementById("schoolTabGroupPage");
  if (!input || !summary || !tbody) return;

  // 高中列表固定排序
  var HIGH_SCHOOL_ORDER = [
    "合肥市第一中学",
    "合肥一六八中学",
    "合肥市第八中学",
    "合肥市第六中学",
    "合肥市第四中学",
    "中国科学技术大学附属中学"
  ];
  var highOrderMap = {};
  HIGH_SCHOOL_ORDER.forEach(function(s, i) { highOrderMap[s] = i; });
  function sortHigh(list) {
    return list.slice().sort(function(a, b) {
      var ai = highOrderMap[a.school] !== undefined ? highOrderMap[a.school] : 999;
      var bi = highOrderMap[b.school] !== undefined ? highOrderMap[b.school] : 999;
      return ai - bi;
    });
  }

  var PAGE_SIZE = 30;
  var all = buildSchoolStats(rows, teamRows);
  var currentLevel = "primary";
  var currentList = [];

  function paint(list, page) {
    currentList = list;
    if (!page || page < 1) page = 1;
    var totalPages = Math.ceil(list.length / PAGE_SIZE) || 1;
    if (page > totalPages) page = totalPages;
    var start = (page - 1) * PAGE_SIZE;
    var end = Math.min(start + PAGE_SIZE, list.length);
    var pageItems = list.slice(start, end);

    if (!list.length) {
      // 高中 tab 时 9 列变 2 列
      var tableEmpty = document.getElementById("schoolsTable");
      var colspan = currentLevel === "high" ? 2 : 9;
      if (tableEmpty) tableEmpty.classList.toggle("hide-awards", currentLevel === "high");
      renderEmpty(tbody, colspan, "No matched schools");
      summary.textContent = "Total 0 schools";
      if (pagination) pagination.innerHTML = "";
      return;
    }
    // 高中 tab 时切换 class 隐藏 7 列
    var table = document.getElementById("schoolsTable");
    if (table) table.classList.toggle("hide-awards", currentLevel === "high");
    tbody.innerHTML = pageItems.map(function(row, idx) {
      var rank = start + idx + 1;
      return "<tr><td>" + rank + "</td><td><a class=\"table-link\" href=\"./hfoi-school-detail?school=" + encodeURIComponent(row.school) + "\">" + escapeHtml(row.school) + "</a></td><td>" + row.teamFirst + "</td><td>" + row.teamSecond + "</td><td>" + row.teamThird + "</td><td>" + row.first + "</td><td>" + row.second + "</td><td>" + row.third + "</td><td>" + row.total + "</td></tr>";
    }).join("");
    summary.textContent = "第 " + page + " / " + totalPages + " 页 | 共 " + list.length + " 所学校";
    if (pagination) {
      var html = "";
      if (page > 1) html += "<button class=\"page-btn\" data-page=\"" + (page - 1) + "\">上一页</button>";
      for (var p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) {
        html += "<button class=\"page-btn" + (p === page ? " active" : "") + "\" data-page=\"" + p + "\">" + p + "</button>";
      }
      if (page < totalPages) html += "<button class=\"page-btn\" data-page=\"" + (page + 1) + "\">下一页</button>";
      pagination.innerHTML = html;
      pagination.querySelectorAll(".page-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          paint(currentList, parseInt(this.getAttribute("data-page")));
        });
      });
    }
  }

  function filterAndPaint(level) {
    currentLevel = level;
    var list = all.filter(function(s) { return s.level === level; });
    if (level === "high") list = sortHigh(list);
    paint(list, 1);
  }

  if (tabGroup) {
    tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        filterAndPaint(btn.getAttribute("data-level"));
        input.value = "";
      });
    });
  }

  function applyFilter() {
    var keyword = normalize(input.value);
    var base = all.filter(function(s) { return s.level === currentLevel; });
    var filtered = keyword ? base.filter(function(row) { return normalize(row.school).indexOf(keyword) !== -1; }) : base;
    if (currentLevel === "high") filtered = sortHigh(filtered);
    paint(filtered, 1);
  }

  input.addEventListener("input", applyFilter);
  filterAndPaint("primary");
}
// ===== Contests Page =====
function renderContests(rows) {
  var input = document.getElementById("contestSearchInput");
  var summary = document.getElementById("contestsSummary");
  var tbody = document.getElementById("contestsBody");
  var tabType = document.getElementById("contestTabType");
  if (!input || !summary || !tbody) return;

  var all = buildContestStats(rows);
  var currentType = "hefei";

  function paint(list) {
    var filtered = list.filter(function(c) {
      return currentType === "hefei" ? c.name.indexOf("年合肥市赛") >= 0 : c.name.indexOf("年合肥市赛") < 0;
    });
    if (!filtered.length) {
      renderEmpty(tbody, 6, "暂无比赛数据");
      summary.textContent = "Total 0 contests";
      return;
    }
    tbody.innerHTML = filtered.map(function(row, idx) {
      return "<tr><td>" + (idx + 1) + "</td><td><a class=\"table-link contest-link\" data-contest-name=\"" + escapeHtml(row.name) + "\" href=\"./hfoi-contest-detail?name=" + encodeURIComponent(row.name) + "\">" + escapeHtml(row.name) + "</a></td><td>" + row.first + "</td><td>" + row.second + "</td><td>" + row.third + "</td><td>" + row.total + "</td></tr>";
    }).join("");
    summary.textContent = "Total " + filtered.length + " contests";

    document.querySelectorAll(".contest-link").forEach(function(a) {
      a.addEventListener("click", function() {
        var name = a.getAttribute("data-contest-name") || "";
        localStorage.setItem("last_contest_name", name);
      });
    });
  }

  if (tabType) {
    tabType.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        tabType.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentType = btn.getAttribute("data-type");
        applyFilter();
      });
    });
  }

  function applyFilter() {
    var keyword = normalize(input.value);
    var base = currentType === "hefei" ? all.filter(function(c) { return c.name.indexOf("年合肥市赛") >= 0; }) : all.filter(function(c) { return c.name.indexOf("年合肥市赛") < 0; });
    paint(keyword ? base.filter(function(row) { return normalize(row.name).indexOf(keyword) !== -1; }) : base);
  }

  input.addEventListener("input", applyFilter);
  applyFilter();
}
// ===== Contest Detail Page =====
function renderContestDetail(rows, teamRows, studentsById) {
  var title = document.getElementById("detailTitle");
  var tabGroup = document.getElementById("contestDetailTabGroup");
  var playerPanel = document.getElementById("contestPlayersPanel");
  var schoolPanel = document.getElementById("contestSchoolsPanel");
  var summary = document.getElementById("detailSummary");
  var tbody = document.getElementById("detailBody");
  var schoolSummary = document.getElementById("schoolAwardSummary");
  var schoolTbody = document.getElementById("schoolAwardBody");
  var searchInput = document.getElementById("contestDetailSearchInput");
  if (!title || !summary || !tbody) return;

  var params = new URLSearchParams(window.location.search);
  var fromUrl = String(params.get("name") || params.get("contest") || "").trim();
  var fromStorage = String(localStorage.getItem("last_contest_name") || "").trim();
  var contestName = fromUrl || fromStorage;

  var uniqueContests = [...new Set(rows.map(contestNameOf).filter(Boolean))];
  if (!contestName && uniqueContests.length === 1) contestName = uniqueContests[0];

  title.textContent = contestName ? "比赛详情: " + contestName : "比赛详情";
  var noteElement = document.getElementById("contestNote");
  if (noteElement) {
    var contestConfig = (contestPriorityRules || []).find(function(rule) { return rule.pattern === contestName; });
    noteElement.textContent = contestConfig && contestConfig.note || "";
    noteElement.hidden = !noteElement.textContent;
    if (!noteElement.hidden) {
      (contestConfig.note_sources || []).forEach(function(source) {
        if (!/^https:\/\//.test(source.url || "")) return;
        noteElement.innerHTML += ' <a class="table-link" href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.title || "来源") + '</a>';
      });
    }
  }
  var isMunicipalContest = contestName.indexOf("年合肥市赛") >= 0;
  var isCspContest = /CSP-[JS]/.test(contestName);
  var showSchoolAwards = isMunicipalContest || isCspContest;
  var schoolTabBtn = tabGroup && tabGroup.querySelector('[data-tab="schools"]');
  if (!showSchoolAwards && schoolTabBtn) { schoolTabBtn.style.display = "none"; if (schoolPanel) schoolPanel.style.display = "none"; }
  if (schoolPanel) {
    var schoolHeaders = schoolPanel.querySelectorAll("thead th");
    if (isCspContest && schoolHeaders.length >= 8) {
      schoolHeaders[5].textContent = "一级人数";
      schoolHeaders[6].textContent = "二级人数";
      schoolHeaders[7].textContent = "三级人数";
    }
  }

  if (!contestName) {
    renderEmpty(tbody, 5, "Missing contest name");
    summary.textContent = "请从比赛列表进入";
    if (schoolSummary) schoolSummary.textContent = "";
    if (schoolTbody) renderEmpty(schoolTbody, 5, "");
    return;
  }

  function compact(text) { return normalize(text).replace(/\s+/g, ""); }
  var target = compact(contestName);
  var list = rows.filter(function(row) { return compact(contestNameOf(row)) === target; });
  if (list.length === 0) {
    list = rows.filter(function(row) { return normalize(contestNameOf(row)).indexOf(normalize(contestName)) !== -1; });
  }

  list.sort(function(a, b) {
    if ((b.year || 0) !== (a.year || 0)) return (b.year || 0) - (a.year || 0);
    var oa = getContestPriority(a.contest);
    var ob = getContestPriority(b.contest);
    if (oa !== ob) return oa - ob;
    return Number(a.rank || 99999) - Number(b.rank || 99999);
  });

  var scoreHeader = document.getElementById("contestScoreHeader");
  var showContestScores = !!scoreHeader && list.some(function(row) {
    return Number.isFinite(row.contest_score);
  });
  var scoreRanks = buildContestScoreRanks(list);
  if (showContestScores) scoreHeader.hidden = false;
  if (showContestScores && list.every(function(row) { return Number.isFinite(row.contest_score); })) {
    list.sort(function(a, b) {
      return (b.contest_score ?? -Infinity) - (a.contest_score ?? -Infinity);
    });
  }

  // ===== Render Players Tab =====
  // Pre-compute max rating for each student from ALL records (跨校合并)
  var maxRatingForSid = {};
  rows.forEach(function(r) {
    var sid = String(r.student_id || "");
    if (!sid) return;
    maxRatingForSid[sid] = Math.max(maxRatingForSid[sid] || 0, getRatingLevel(r, rows));
  });
  function renderPlayers() {
    var keyword = normalize(searchInput && searchInput.value);
    var visibleList = keyword ? list.filter(function(row) {
      return normalize(row.name).indexOf(keyword) !== -1 || normalize(row.school).indexOf(keyword) !== -1;
    }) : list;
    if (!visibleList.length) {
      renderEmpty(tbody, showContestScores ? 6 : 5, "暂无排名记录");
      summary.textContent = keyword ? "未找到匹配的学生或学校" : "共 0 条记录";
      return;
    }

 var scoreEl = document.getElementById("playerDetailScore");
  var contestTotals = {};
  if (scoreEl) {
    rows.forEach(function(r) {
      var cc = String(r.contest || "").trim();
      if (cc) { if (!contestTotals[cc]) contestTotals[cc] = 0; contestTotals[cc]++; }
    });
    var totalScore = 0;
    var maxScore = 0;
    visibleList.forEach(function(r) {
      var w = getContestWeight(String(r.contest || "").trim());
      if (w > 0) {
        var rk = Number(r.rank || 0);
        var tp = contestTotals[String(r.contest || "").trim()] || 0;
        if (rk > 0 && tp > 0) {
          var sc = Math.round(100 * (2 - Math.sqrt(rk / tp)) * w);
          totalScore += sc;
          if (sc > maxScore) maxScore = sc;
        }
      }
    });
    if (totalScore > 0) {
        scoreEl.textContent = "评分: " + totalScore + " (最高单场: " + maxScore + ")";
    }
  }

  tbody.innerHTML = visibleList.map(function(row) {
      var rl2 = maxRatingForSid[String(row.student_id || "")] || 0;
      var rlCls = " " + getPlayerNameClass(row.student_id, rl2, studentsById);
      var rank = scoreRanks.get(row) ?? row.rank;
      var scoreCell = showContestScores ? '<td>' + escapeHtml(row.contest_score ?? "—") + '</td>' : '';
      return '<tr><td>' + escapeHtml(rank) + '</td><td>' + '<a class="table-link' + rlCls + '" href="./hfoi-player-detail?sid=' + encodeURIComponent(row.student_id || "") + '">' + escapeHtml(row.name) + '</a></td><td>' + '<a class="table-link" href="./hfoi-school-detail?school=' + encodeURIComponent(row.school) + '">' + escapeHtml(row.school) + '</a></td>' + scoreCell + '<td>' + escapeHtml(row.award) + '</td><td>' + escapeHtml(row.year) + '</td></tr>';
    }).join("");
    summary.textContent = keyword ? "找到 " + visibleList.length + " 条，共 " + list.length + " 条记录" : "共 " + list.length + " 条记录";
    if (showContestScores && list.some(function(row) { return !Number.isFinite(row.contest_score); })) {
      summary.textContent += " · 分数存档不完整，已知同分者并列，缺分者保留原名次";
    }
  }

  // ===== Render Schools Tab =====
    function renderSchoolsTab() {
    if (!schoolSummary || !schoolTbody) return;

    // Filter teamRows by matching contest name
    var target = compact(contestName);
    var filteredTeams = [];
    if (teamRows && teamRows.length) {
      teamRows.forEach(function(tr) {
        var tc = String(tr.contest || "");
        // If no contest field, apply to all; otherwise match by compact
        if (!tc || compact(tc) === target) {
          filteredTeams.push(tr);
        }
      });
    }

    var showTeamAwards = !isCspContest && filteredTeams.some(function(tr) {
      return Number(tr.teamFirst) > 0 || Number(tr.teamSecond) > 0 || Number(tr.teamThird) > 0;
    });
    if (schoolPanel) {
      var teamHeaders = schoolPanel.querySelectorAll("thead th");
      for (var column = 2; column <= 4; column++) {
        if (teamHeaders[column]) teamHeaders[column].style.display = showTeamAwards ? "" : "none";
      }
    }

    // Count distinct individual winners by school and award level.
    var individualBySchool = {};
    list.forEach(function(row) {
      var school = String(row.school || "");
      var level = getAwardLevel(row.award);
      if (!school || !level) return;
      if (!individualBySchool[school]) individualBySchool[school] = { first: new Set(), second: new Set(), third: new Set() };
      var studentKey = String(row.student_id || row.name || row.id || "");
      if (!studentKey) return;
      if (level === 1) individualBySchool[school].first.add(studentKey);
      else if (level === 2) individualBySchool[school].second.add(studentKey);
      else if (level === 3) individualBySchool[school].third.add(studentKey);
    });

    // Combine schools from team awards and individual results. A school can appear
    // here even when it did not receive a team award.
    var schoolsByName = {};
    filteredTeams.forEach(function(tr) {
      var s = String(tr.school || "");
      if (!s) return;
      schoolsByName[s] = {
        school: s,
        teamFirst: Number(tr.teamFirst || 0),
        teamSecond: Number(tr.teamSecond || 0),
        teamThird: Number(tr.teamThird || 0),
        individualFirst: 0,
        individualSecond: 0,
        individualThird: 0,
        pos: Number(tr.pos || 999)
      };
    });

    Object.keys(individualBySchool).forEach(function(s) {
      var individual = individualBySchool[s];
      if (!schoolsByName[s]) {
        schoolsByName[s] = {
          school: s,
          teamFirst: 0,
          teamSecond: 0,
          teamThird: 0,
          pos: 999
        };
      }
      schoolsByName[s].individualFirst = individual.first.size;
      schoolsByName[s].individualSecond = individual.second.size;
      schoolsByName[s].individualThird = individual.third.size;
    });

    var schoolList = Object.keys(schoolsByName).map(function(s) { return schoolsByName[s]; });

    schoolList.sort(function(a, b) {
      return b.individualFirst - a.individualFirst ||
        b.individualSecond - a.individualSecond ||
        b.individualThird - a.individualThird ||
        a.school.localeCompare(b.school, "zh-CN");
    });

    var keyword = normalize(searchInput && searchInput.value);
    var studentSchools = new Set();
    if (keyword) list.forEach(function(row) {
      if (normalize(row.name).indexOf(keyword) !== -1) studentSchools.add(normalize(row.school));
    });
    var visibleSchools = keyword ? schoolList.filter(function(item) {
      var schoolName = normalize(item.school);
      return schoolName.indexOf(keyword) !== -1 || studentSchools.has(schoolName);
    }) : schoolList;

    if (visibleSchools.length === 0) {
      renderEmpty(schoolTbody, showTeamAwards ? 8 : 5, "暂无学校数据");
      schoolSummary.textContent = keyword ? "未找到匹配的学生或学校" : "共 0 所学校";
      return;
    }

    schoolTbody.innerHTML = visibleSchools.map(function(s, idx) {
      var schoolLink = '<a class="table-link" href="./hfoi-school-detail?school=' + encodeURIComponent(s.school) + '">' + escapeHtml(s.school) + '</a>';
      if (!showTeamAwards) {
        return '<tr><td>' + (idx + 1) + '</td><td>' + schoolLink + '</td><td>' + s.individualFirst + '</td><td>' + s.individualSecond + '</td><td>' + s.individualThird + '</td></tr>';
      }
      return '<tr><td>' + (idx + 1) + '</td><td>' + schoolLink + '</td><td>' + s.teamFirst + '</td><td>' + s.teamSecond + '</td><td>' + s.teamThird + '</td><td>' + s.individualFirst + '</td><td>' + s.individualSecond + '</td><td>' + s.individualThird + '</td></tr>';
    }).join("");
    schoolSummary.textContent = keyword ? "找到 " + visibleSchools.length + " 所，共 " + schoolList.length + " 所学校" : "共 " + schoolList.length + " 所学校";
  }  // ===== Tab Switching =====
  var panels = {};
  document.querySelectorAll('[id$="Panel"]').forEach(function(p) { panels[p.id] = p; });
  var allPanels = document.getElementById("contestPlayersPanel") && document.getElementById("contestSchoolsPanel");

  function switchTab(tab) {
    if (tabGroup) {
      tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
      var btn = tabGroup.querySelector('[data-tab="' + tab + '"]');
      if (btn) btn.classList.add("active");
    }
    if (playerPanel) playerPanel.style.display = tab === "players" ? "" : "none";
    if (schoolPanel) schoolPanel.style.display = tab === "schools" ? "" : "none";
    if (tab === "players") renderPlayers();
    if (tab === "schools") renderSchoolsTab();
  }

  if (tabGroup) {
    tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        switchTab(btn.getAttribute("data-tab"));
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", function() {
      var active = tabGroup && tabGroup.querySelector(".tab-btn.active");
      if (active && active.getAttribute("data-tab") === "schools") renderSchoolsTab();
      else renderPlayers();
    });
  }

  // Default: show players tab
  switchTab("players");
}
// ===== Player Detail =====
function buildContestScoreRanks(rows) {
  var groups = new Map();
  var ranks = new Map();
  rows.forEach(function(row) {
    var contest = contestNameOf(row);
    if (!groups.has(contest)) groups.set(contest, []);
    groups.get(contest).push(row);
  });
  groups.forEach(function(group) {
    // 公示总排名覆盖全体参赛者，不能按本站收录的合肥子集重排。
    if (group.every(function(row) { return row.rank_scope === "overall"; })) {
      group.forEach(function(row) { ranks.set(row, row.rank); });
      return;
    }
    if (!group.every(function(row) { return Number.isFinite(row.contest_score); })) {
      var firstRankForScore = new Map();
      group.forEach(function(row) {
        if (!Number.isFinite(row.contest_score) || !(Number(row.rank) > 0)) return;
        var firstRank = firstRankForScore.get(row.contest_score) ?? Infinity;
        firstRankForScore.set(row.contest_score, Math.min(firstRank, Number(row.rank)));
      });
      group.forEach(function(row) {
        if (firstRankForScore.has(row.contest_score)) ranks.set(row, firstRankForScore.get(row.contest_score));
      });
      return;
    }
    group.sort(function(a, b) { return b.contest_score - a.contest_score; });
    var rank = 0;
    group.forEach(function(row, index) {
      if (index === 0 || row.contest_score !== group[index - 1].contest_score) rank = index + 1;
      ranks.set(row, rank);
    });
  });
  return ranks;
}

function renderPlayerDetail(rows, profiles, studentsById, identityAliases) {
  var scoreRanks = buildContestScoreRanks(rows);
  var title = document.getElementById("playerDetailTitle");
  var summary = document.getElementById("playerDetailSummary");
  var tbody = document.getElementById("playerDetailBody");
  if (!title || !summary || !tbody) return;

  var params = new URLSearchParams(window.location.search);
  var sid = String(params.get("sid") || "").trim();
  sid = (identityAliases && identityAliases[sid]) || sid;
  var nameParam = String(params.get("name") || "").trim();
  var schoolParam = String(params.get("school") || "").trim();

  if (!sid && !nameParam) {
    renderEmpty(tbody, 4, "Missing player id");
    summary.textContent = "请从选手列表进入";
    return;
  }

  // 旧姓名链接只有唯一身份匹配时才跳转，不能把同名学生默认为第一人。
  if (!sid && nameParam) {
    var matches = [...new Set(rows.filter(function(row) {
      return (row.name === nameParam || row.original_name === nameParam) && (!schoolParam || row.school === schoolParam);
    }).map(function(row) { return row.student_id; }))];
    if (matches.length > 1) {
      title.textContent = nameParam + " · 存在同名选手";
      summary.textContent = "找到多个独立身份，请选择对应选手";
      tbody.innerHTML = matches.map(function(id) {
        var person = studentsById[id];
        return '<tr><td colspan="5"><a class="table-link" href="./hfoi-player-detail.html?sid=' + encodeURIComponent(id) + '">' + escapeHtml(person.name + ' · ' + id + ' · ' + (person.school_history || []).join(' / ')) + '</a></td></tr>';
      }).join('');
      return;
    }
    sid = matches[0] || '';
  }

  if (!sid) {
    renderEmpty(tbody, 4, "暂无该选手记录");
    summary.textContent = "共 0 条记录";
    return;
  }

  var stu = (studentsById && studentsById[sid]) || null;
  var displayName = stu ? stu.name : nameParam;
  title.textContent = displayName;

  // 过滤:按 sid
  var list = rows.filter(function(row) { return String(row.student_id || "") === sid; });

  if (!list.length) {
    renderEmpty(tbody, 4, "暂无该选手记录");
    summary.textContent = "共 0 条记录";
    return;
  }

  renderPlayerRatingChart(list, rows);

  // Show player profile if available
  var profilePanel = document.getElementById("playerProfilePanel");
  if (profilePanel && profiles && profiles.length) {
    var matchingProfiles = profiles.filter(function(p) { return p.id === sid; });
    [['profileLuogu', 'luogu', 'https://www.luogu.com.cn/user/'], ['profileCF', 'codeforces', 'https://codeforces.com/profile/'], ['profileAtCoder', 'atcoder', 'https://atcoder.jp/users/']].forEach(function(config) {
      var node = document.getElementById(config[0]);
      var accounts = [...new Set(matchingProfiles.map(function(p) { return p[config[1]]; }).filter(Boolean))];
      if (node) node.innerHTML = accounts.map(function(account) { return '<a class="table-link" href="' + config[2] + encodeURIComponent(account) + '" target="_blank" rel="noopener">' + escapeHtml(account) + '</a>'; }).join(' / ') || '-';
    });
    profilePanel.style.display = matchingProfiles.length ? "" : "none";
  }

  list.sort(function(a, b) {
    if ((b.year || 0) !== (a.year || 0)) return (b.year || 0) - (a.year || 0);
    var oa = getContestPriority(a.contest);
    var ob = getContestPriority(b.contest);
    if (oa !== ob) return oa - ob;
    return Number(a.rank || 99999) - Number(b.rank || 99999);
  });

  // Show player rating (max over ALL records)
  var ratingEl = document.getElementById("playerDetailRating");
  if (ratingEl) {
    var maxRating = 0;
    list.forEach(function(r) { var rlv = getRatingLevel(r, rows); if (rlv > maxRating) maxRating = rlv; });
    ratingEl.textContent = maxRating > 0 ? maxRating + " 级" : "-";
    if (title) title.className = getPlayerNameClass(sid, maxRating, studentsById);
  }

  tbody.innerHTML = list.map(function(row) {
    var cname = contestNameOf(row);
    var contestLink = '<a class="table-link" href="./hfoi-contest-detail?name=' + encodeURIComponent(cname) + '">' + escapeHtml(cname) + '</a>';
    
    var sc = 0;
    var w = getContestWeight(cname);
    if (w > 0) {
      var rk = Number(row.rank || 0);
      var tp = 0;
      for (var ri = 0; ri < rows.length; ri++) {
        if (String(rows[ri].contest || "").trim() === cname) tp++;
      }
      if (rk > 0 && tp > 0) {
        sc = Math.round(100 * (2 - Math.sqrt(rk / tp)) * w);
      }
    }
    return '<tr><td>' + contestLink + '</td><td><a class="table-link" href="./hfoi-school-detail?school=' + encodeURIComponent(row.school) + '">' + escapeHtml(row.school) + '</a></td><td>' + escapeHtml(row.award) + '</td><td>' + escapeHtml(scoreRanks.get(row) ?? row.rank) + '</td><td>+' + sc + '</td></tr>';
  }).join("");
  summary.textContent = "共 " + list.length + " 条记录";
}

// ===== Player Detail: Rating Trend Chart =====
function renderPlayerRatingChart(list, allRows) {
  var panel = document.getElementById("playerRatingChartPanel");
  var chartDom = document.getElementById("playerRatingChart");
  var empty = document.getElementById("playerRatingChartEmpty");
  if (!panel || !chartDom) return;

  var annualBest = {};
  list.forEach(function(row) {
    var year = Number(row.year || 0);
    var rating = getRatingLevel(row, allRows);
    if (!year || !rating) return;
    if (!annualBest[year] || rating > annualBest[year].rating) {
      annualBest[year] = { rating: rating, records: [row] };
    } else if (rating === annualBest[year].rating) {
      annualBest[year].records.push(row);
    }
  });
  var ratedYears = Object.keys(annualBest).map(Number).sort(function(a, b) { return a - b; });
  if (!ratedYears.length) return;

  panel.style.display = "";
  var years = [];
  for (var year = ratedYears[0]; year <= ratedYears[ratedYears.length - 1]; year++) years.push(year);
  var cumulative = 0;
  var values = years.map(function(year) {
    if (annualBest[year] && annualBest[year].rating > cumulative) cumulative = annualBest[year].rating;
    return cumulative || null;
  });

  var tries = 0;
  function start() {
    if (typeof echarts === "undefined") {
      if (++tries < 50) return setTimeout(start, 100);
      if (empty) {
        empty.textContent = "图表库加载失败";
        empty.style.display = "";
      }
      return;
    }
    if (empty) empty.style.display = "none";
    var chart = echarts.init(chartDom);
    chart.setOption({
      tooltip: {
        trigger: "axis",
        formatter: function(params) {
          var year = params[0].axisValue;
          var lines = [year + " 年", "评级：<b>" + params[0].value + " 级</b>"];
          var item = annualBest[year];
          if (item) item.records.forEach(function(row) {
            lines.push(escapeHtml(row.contest + " · " + row.award));
          });
          return lines.join("<br>");
        }
      },
      grid: { left: 55, right: 28, top: 28, bottom: 38 },
      xAxis: { type: "category", boundaryGap: false, data: years },
      yAxis: {
        type: "value", min: 1, max: 10, interval: 1,
        axisLabel: { formatter: function(value) { return value + "级"; } },
        splitLine: { lineStyle: { color: "#e5e7eb" } }
      },
      series: [{
        name: "评级",
        type: "line",
        data: values,
        connectNulls: true,
        symbol: "circle",
        symbolSize: 10,
        smooth: false,
        lineStyle: { color: "#4f46e5", width: 3 },
        itemStyle: { color: "#4f46e5", borderColor: "#fff", borderWidth: 2 },
        areaStyle: { color: "rgba(79, 70, 229, 0.08)" }
      }]
    });
    window.addEventListener("resize", function() { chart.resize(); });
  }
  start();
}
// ===== School Detail =====
function renderSchoolDetail(rows, teamRows, studentsById) {
  var title = document.getElementById("schoolDetailTitle");
  var summary = document.getElementById("schoolDetailSummary");
  var tbody = document.getElementById("schoolDetailBody");
  var tabGroup = document.getElementById("schoolDetailTabGroup");
  var contestToggle = document.getElementById("schoolDetailContestToggle");
  var contestContent = document.getElementById("schoolDetailContestContent");
  if (!title || !summary || !tbody) return;

  if (contestToggle && contestContent) {
    contestToggle.addEventListener("click", function() {
      var willExpand = contestContent.hidden;
      contestContent.hidden = !willExpand;
      contestToggle.setAttribute("aria-expanded", willExpand ? "true" : "false");
      contestToggle.textContent = willExpand ? "收起" : "展开";
    });
  }

  var params = new URLSearchParams(window.location.search);
  var school = String(params.get("school") || "").trim();

  if (!school) {
    renderEmpty(tbody, 7, "Missing school name");
    summary.textContent = "请从学校列表进入";
    return;
  }

  title.textContent = "学校详情: " + school;

  var n = function(v) { return String(v || "").trim().toLowerCase(); };
  var ns = n(school);
  var list = rows.filter(function(row) { return n(row.school) === ns; });

  if (!list.length) {
    renderEmpty(tbody, 7, "暂无该学校记录");
    summary.textContent = "共 0 场比赛";
    return;
  }

  // Group by contest, count individual awards per contest
  var contestMap = new Map();
  list.forEach(function(row) {
    var cname = contestNameOf(row);
    if (!cname) return;
    if (cname.indexOf("年合肥市赛") < 0) return;  // 只显示合肥市赛
    if (!contestMap.has(cname)) {
      contestMap.set(cname, { contest: cname, teamFirst: 0, teamSecond: 0, teamThird: 0, first: 0, second: 0, third: 0 });
    }
    var item = contestMap.get(cname);
    var lv = getAwardLevel(row.award);
    if (lv === 1) item.first += 1;
    if (lv === 2) item.second += 1;
    if (lv === 3) item.third += 1;
  });

  // Cross-reference team awards from school_teams.json (match by contest + school)
  contestMap.forEach(function(item, cname) {
    if (teamRows && teamRows.length) {
      var cn = normalize(item.contest);
      teamRows.forEach(function(tr) {
        var trContest = String(tr.contest || "");
        if (normalize(trContest) === cn && normalize(String(tr.school || "")) === ns) {
          item.teamFirst = Number(tr.teamFirst || 0);
          item.teamSecond = Number(tr.teamSecond || 0);
          item.teamThird = Number(tr.teamThird || 0);
        }
      });
    }
  });

  var contestList = [...contestMap.values()].sort(function(a, b) {
    return a.contest.localeCompare(b.contest, "zh-CN");
  });

  // 整段比赛表 panel:0 数据时隐藏(没意义的"暂无比赛数据"占位去掉)
  var contestPanel = document.getElementById("schoolDetailContestPanel");
  if (contestPanel) contestPanel.style.display = contestList.length ? "" : "none";

  var currentTab = "all";

  function paint() {
    var filtered = currentTab === "all" ? contestList : contestList.filter(function(item) {
      if (currentTab === "primary") return item.contest.indexOf("小学") >= 0;
      if (currentTab === "middle") return item.contest.indexOf("初中") >= 0;
      if (currentTab === "high") return item.contest.indexOf("年合肥市赛") < 0;
      return true;
    });
    // 高中 tab 不显示团体奖(3 列)
    var table = document.getElementById("schoolDetailTable");
    var hideTeam = currentTab === "high";
    if (table) table.classList.toggle("hide-team-awards", hideTeam);
    var colspan = hideTeam ? 4 : 7;
    if (!filtered.length) {
      renderEmpty(tbody, colspan, "暂无比赛数据");
      summary.textContent = "共 0 场比赛";
      return;
    }
    tbody.innerHTML = filtered.map(function(item) {
      var cname = item.contest;
      var contestLink = '<a class="table-link" href="./hfoi-contest-detail?name=' + encodeURIComponent(cname) + '">' + escapeHtml(cname) + '</a>';
      if (hideTeam) {
        return '<tr><td>' + contestLink + '</td><td>' + item.first + '</td><td>' + item.second + '</td><td>' + item.third + '</td></tr>';
      }
      return '<tr><td>' + contestLink + '</td><td>' + item.teamFirst + '</td><td>' + item.teamSecond + '</td><td>' + item.teamThird + '</td><td>' + item.first + '</td><td>' + item.second + '</td><td>' + item.third + '</td></tr>';
    }).join("");
    summary.textContent = "共 " + filtered.length + " 场比赛";
  }

  if (tabGroup) {
    tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        currentTab = btn.getAttribute("data-tab");
        paint();
      });
    });
  }

  paint();

  // 折线图 + 选手列表
  renderSchoolChart(list, rows, studentsById);
  renderSchoolPlayerList(list, rows, studentsById);
}

// ===== School Detail: Award Trend Chart =====
function classifyContestType(contest) {
  var c = String(contest || "");
  // 顺序很重要:长的/特殊的先匹配
  if (c.indexOf("省选") >= 0) return "省选";
  if (c.indexOf("市赛") >= 0 && c.indexOf("小学组") >= 0) return "市赛小学组";
  if (c.indexOf("市赛") >= 0 && c.indexOf("初中组") >= 0) return "市赛初中组";
  if (c.indexOf("CSP-S") >= 0) return "CSP-S";
  if (c.indexOf("CSP-J") >= 0) return "CSP-J";
  if (c.indexOf("NOI ") >= 0 && c.indexOf("NOIP") < 0) return "NOI";
  if (c.indexOf("APIO") >= 0) return "APIO";
  if (c.indexOf("WC") >= 0) return "WC";
  if (c.indexOf("NOIP") >= 0) return "NOIP";
  return null;
}

function buildSchoolChartData(list, allRows, type) {
  // 全市每年该类比赛记录数(用来判断"是否已举办")
  var globalByYear = {};
  allRows.forEach(function(r) {
    if (classifyContestType(r.contest) !== type) return;
    var y = Number(r.year || 0);
    if (!y) return;
    globalByYear[y] = (globalByYear[y] || 0) + 1;
  });

  // 校内按年聚合。type 决定用"金/银/铜"还是"一/二/三等"识别奖项
  var byYear = {};
  list.forEach(function(r) {
    if (classifyContestType(r.contest) !== type) return;
    var y = Number(r.year || 0);
    if (!y) return;
    if (!byYear[y]) byYear[y] = { gold: 0, silver: 0, bronze: 0 };
    var medal = getMedalLevel(r.award, type);
    if (medal === "gold") byYear[y].gold++;
    else if (medal === "silver") byYear[y].silver++;
    else if (medal === "bronze") byYear[y].bronze++;
  });

  // 某年全市无记录 → null(不画点,折线段断开,语义:"未举办")
  var years = [2021, 2022, 2023, 2024, 2025, 2026];
  function v(y, key) {
    if (!globalByYear[y]) return null;
    return (byYear[y] && byYear[y][key]) || 0;
  }
  // NOI / APIO / WC 用"金/银/铜"；CSP-J/S 公示使用"一/二/三级"；其余使用"一/二/三等"
  var useMedal = type === "NOI" || type === "APIO" || type === "WC";
  var useCspLevel = type === "CSP-J" || type === "CSP-S";
  var labels = useMedal ? ["铜牌", "银牌", "金牌"] : useCspLevel ? ["三级", "二级", "一级"] : ["三等奖", "二等奖", "一等奖"];
  return {
    years: years,
    // z 顺序:数组后面的画在上面 → 把"最高档"放最后(顶层)
    series: [
      { name: labels[0], data: years.map(function(y) { return v(y, "bronze"); }), color: "#a0522d", z: 1 },
      { name: labels[1], data: years.map(function(y) { return v(y, "silver"); }), color: "#9ca3af", z: 2 },
      { name: labels[2], data: years.map(function(y) { return v(y, "gold"); }),   color: "#d4a017", z: 3 }
    ]
  };
}

function renderSchoolChart(list, allRows, studentsById) {
  var chartDom = document.getElementById("schoolChart");
  var empty = document.getElementById("schoolChartEmpty");
  var tabGroup = document.getElementById("schoolChartTabGroup");
  if (!chartDom || !tabGroup) return;

  // 筛选该校 strict 范围内"有数据"的比赛类型
  var ALL_TYPES = ["市赛小学组", "市赛初中组", "CSP-S", "CSP-J", "NOIP", "NOI", "APIO", "WC", "省选"];
  var availableTypes = ALL_TYPES.filter(function(t) {
    return list.some(function(r) { return classifyContestType(r.contest) === t; });
  });

  // 0 数据:整个 chart panel 隐藏
  if (!availableTypes.length) {
    var chartPanel = document.getElementById("schoolDetailChartPanel");
    if (chartPanel) chartPanel.style.display = "none";
    return;
  }

  // 用有数据的类型重写 tab group
  tabGroup.innerHTML = availableTypes.map(function(t, i) {
    return '<button class="tab-btn' + (i === 0 ? " active" : "") + '" data-type="' + t + '">' + t + '</button>';
  }).join("");

  var chart = null;
  var echartsWaitTries = 0;
  function tryInit() {
    if (typeof echarts === "undefined") {
      // 等 echarts 本地脚本加载,最多等 5 秒
      if (++echartsWaitTries > 50) {
        if (empty) {
          empty.textContent = "图表库加载失败,请检查 vendor/echarts.min.js";
          empty.style.display = "";
        }
        return;
      }
      setTimeout(tryInit, 100);
      return;
    }
    chart = echarts.init(chartDom);
    paintChart(availableTypes[0]);
  }

  function paintChart(type) {
    var data = buildSchoolChartData(list, allRows, type);
    if (!data.years.length) {
      chart.clear();
      if (empty) empty.style.display = "";
      return;
    }
    if (empty) empty.style.display = "none";
    chart.setOption({
      tooltip: { trigger: "axis" },
      legend: { data: data.series.map(function(s) { return s.name; }), top: 10 },
      grid: { left: 50, right: 30, top: 50, bottom: 40 },
      xAxis: { type: "category", data: data.years, boundaryGap: false },
      yAxis: { type: "value", minInterval: 1, min: 0 },
      series: data.series.map(function(s) {
        return {
          name: s.name,
          type: "line",
          smooth: false,
          connectNulls: false,
          symbol: "circle",
          symbolSize: 9,
          data: s.data,
          z: s.z || 1,
          itemStyle: { color: s.color, borderColor: "#fff", borderWidth: 2 },
          lineStyle: { color: s.color, width: 3, shadowColor: s.color, shadowBlur: 6, shadowOffsetY: 2 },
          emphasis: { focus: "series", lineStyle: { width: 4 } }
        };
      })
    });
  }

  tabGroup.querySelectorAll(".tab-btn").forEach(function(btn) {
    btn.addEventListener("click", function() {
      tabGroup.querySelectorAll(".tab-btn").forEach(function(b) { b.classList.remove("active"); });
      btn.classList.add("active");
      paintChart(btn.getAttribute("data-type"));
    });
  });

  // 窗口大小变化时重绘
  window.addEventListener("resize", function() { if (chart) chart.resize(); });

  tryInit();
}

// ===== School Detail: Player List =====
function renderSchoolPlayerList(list, allRows, studentsById) {
  var tbody = document.getElementById("schoolPlayersBody");
  var summary = document.getElementById("schoolPlayersSummary");
  var pagination = document.getElementById("schoolPlayersPagination");
  if (!tbody) return;

  var PAGE_SIZE = 30;

  // 选手列表只列出该校的(strict 范围),但评级用全局 allRows 算(跨校合并)
  var maxRatingBySid = {};
  allRows.forEach(function(r) {
    var sid = String(r.student_id || "");
    if (!sid) return;
    if (!maxRatingBySid[sid]) maxRatingBySid[sid] = 0;
    var rl = getRatingLevel(r, allRows);
    if (rl > maxRatingBySid[sid]) maxRatingBySid[sid] = rl;
  });

  var bySid = {};
  list.forEach(function(r) {
    var sid = String(r.student_id || "");
    if (!sid) return;
    if (!bySid[sid]) {
      var stu = (studentsById && studentsById[sid]) || null;
      bySid[sid] = {
        sid: sid,
        name: stu ? stu.name : String(r.name || ""),
        maxRating: maxRatingBySid[sid] || 0
      };
    }
  });

  var players = Object.values(bySid).sort(function(a, b) {
    if (b.maxRating !== a.maxRating) return b.maxRating - a.maxRating;
    return a.name.localeCompare(b.name, "zh-CN");
  });

  if (!players.length) {
    renderEmpty(tbody, 3, "暂无选手记录");
    if (summary) summary.textContent = "共 0 名选手";
    if (pagination) pagination.innerHTML = "";
    return;
  }

  function paint(page) {
    if (!page || page < 1) page = 1;
    var totalPages = Math.ceil(players.length / PAGE_SIZE) || 1;
    if (page > totalPages) page = totalPages;
    var start = (page - 1) * PAGE_SIZE;
    var end = Math.min(start + PAGE_SIZE, players.length);
    var pageItems = players.slice(start, end);

    tbody.innerHTML = pageItems.map(function(p, idx) {
      var rlCls = getPlayerNameClass(p.sid, p.maxRating, studentsById);
      var rlText = p.maxRating > 0 ? p.maxRating : "-";
      return '<tr><td>' + (start + idx + 1) + '</td><td><a class="table-link ' + rlCls + '" href="./hfoi-player-detail?sid=' + encodeURIComponent(p.sid) + '">' + escapeHtml(p.name) + '</a></td><td>' + rlText + '</td></tr>';
    }).join("");

    if (summary) summary.textContent = "第 " + page + " / " + totalPages + " 页 | 共 " + players.length + " 名选手";

    if (pagination) {
      if (totalPages <= 1) { pagination.innerHTML = ""; return; }
      var html = "";
      if (page > 1) html += "<button class=\"page-btn\" data-page=\"" + (page - 1) + "\">上一页</button>";
      for (var p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) {
        html += "<button class=\"page-btn" + (p === page ? " active" : "") + "\" data-page=\"" + p + "\">" + p + "</button>";
      }
      if (page < totalPages) html += "<button class=\"page-btn\" data-page=\"" + (page + 1) + "\">下一页</button>";
      pagination.innerHTML = html;
      pagination.style.display = "";
      pagination.querySelectorAll(".page-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var np = parseInt(this.getAttribute("data-page"));
          paint(np);
          // 滚到选手列表顶部
          try { document.getElementById("schoolPlayersPagination").scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
        });
      });
    }
  }

  paint(1);
}

// ===== Init =====

async function loadPlayerProfiles() {
  try {
    const response = await fetch("./data/player_profiles.json");
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function loadPinyin() {
  var h = {"黄乐逸":{"full":"huang le yi","short":"hly"},"吴一鸣":{"full":"wu yi ming","short":"wym"}};
  try {
    const r = await fetch("./data/pinyin.json?v=" + 1749177600000);
    if (!r.ok) return h;
    const d = await r.json();
    return (typeof d === "object" && !Array.isArray(d)) ? Object.assign({}, h, d) : h;
  } catch { return h; }
}
 
async function loadContestPriority() {
  try {
    const r = await fetch("./data/contest_priority.json");
    if (r.ok) contestPriorityRules = await r.json();
  } catch(e) {}
}

async function init() {
  setActiveNav();
  try {
    var rows, teamRows, profiles;
    var data = await Promise.all([loadResults(), loadSchoolTeams(), loadAnnouncements(), loadPlayerProfiles(), loadPinyin(), loadSchoolAliases(), loadStudents()]);
    rows = data[0];
    teamRows = data[1];
    var announcements = data[2];
        profiles = data[3];
   var pinyin = data[4];
   var aliases = data[5] || {};
   var studentsData = data[6] || { byId: {}, list: [] };
   var identityResponse = await fetch('./data/identity_events.json', { cache: 'no-store' });
   if (!identityResponse.ok) throw new Error('身份数据加载失败');
   var identityView = HFOIIdentity.project(studentsData.list, rows, await identityResponse.json());
   rows = identityView.rows;
   var studentsById = identityView.byId;
    // 应用学校别名标准化(例:"安徽省合肥市第四十五中学" -> "合肥市第四十五中学")
    if (aliases && Object.keys(aliases).length) {
      applySchoolAliases(rows, aliases);
      if (teamRows && teamRows.length) applySchoolAliases(teamRows, aliases);
    }
   var identityMetadata = HFOIIdentity.metadata(identityView, profiles, {});
   profiles = identityMetadata.profiles;
    await loadContestPriority();
   var page = document.body.dataset.page;
    if (page === "home") renderHome(rows, teamRows, announcements, studentsById);
    if (page === "players") renderPlayers(rows, studentsById, pinyin);
    if (page === "schools") renderSchools(rows, teamRows);
    if (page === "contests") renderContests(rows);
    if (page === "contest-detail") renderContestDetail(rows, teamRows, studentsById);
    if (page === "player-detail") renderPlayerDetail(rows, profiles, studentsById, identityView.aliases);
    if (page === "school-detail") renderSchoolDetail(rows, teamRows, studentsById);
    if (page === "about") {
      var values = { sEntries: rows.length, sPlayers: identityView.students.length, sSchools: new Set(rows.map(function(r) { return r.school; })).size, sContests: new Set(rows.map(contestNameOf)).size, sYears: new Set(rows.map(function(r) { return r.year; }).filter(Boolean)).size, sMerges: identityView.students.filter(function(p) { return p.member_ids.length > 1; }).length };
      Object.keys(values).forEach(function(id) { var node = document.getElementById(id); if (node) node.textContent = values[id]; });
    }
  } catch (error) {
    console.error(error);
    document.querySelectorAll("tbody").forEach(function(tbody) { renderEmpty(tbody, 10, "数据加载失败"); });
    document.querySelectorAll(".summary").forEach(function(node) { node.textContent = "数据文件加载失败"; });
  }
}

init();
// Site visit counter
try {
  var _vf = document.querySelector(".container.footer") || document.querySelector(".footer");
  if (_vf && !_vf.querySelector(".visit-counter")) {
    var _vd = document.createElement("div");
    _vd.className = "visit-counter";
    _vd.style.cssText = "font-size:0.75rem;color:hsl(var(--muted-foreground));margin-top:4px;text-align:center";
    _vd.innerHTML = '本站总访问量 <span id="busuanzi_value_site_pv">…</span> 次 · 访客 <span id="busuanzi_value_site_uv">…</span> 人次';
    _vf.appendChild(_vd);
  }
  if (!window.__hfoiBusuanziLoaded) {
    window.__hfoiBusuanziLoaded = true;
    var _bs = document.createElement("script");
    _bs.src = "https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js";
    _bs.async = true;
    document.head.appendChild(_bs);
  }
} catch(e) {}

