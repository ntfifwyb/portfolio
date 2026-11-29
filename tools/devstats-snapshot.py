#!/usr/bin/env python3
"""Write site/devstats.js: a snapshot of a few all-time development numbers from devstats
(the user's stats tool, linked onto PATH by claude-toolkit's install), shown at the bottom
of the home page. The site itself stays static: tools/refresh-devstats.mjs runs this with
--refresh on a timer and redeploys when the numbers change (claude-toolkit's ./install sets
up the timer).

Only aggregate counts go out (the repo and the site are public): no $ amounts, no
project, handoff or task names, no paths.
"""
import argparse
import datetime
import importlib.machinery
import importlib.util
import json
import shutil
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "site" / "devstats.js"


def devstats():
    exe = shutil.which("devstats")
    if not exe:
        sys.exit("devstats-snapshot: devstats isn't on PATH (claude-toolkit's ./install links it)")
    loader = importlib.machinery.SourceFileLoader("devstats", str(Path(exe).resolve()))
    spec = importlib.util.spec_from_loader("devstats", loader)
    mod = importlib.util.module_from_spec(spec)
    loader.exec_module(mod)
    return mod


def snapshot(d):
    mine, others = d.load()
    rows = list(d.merge({r[d.ID]: r for r in mine}, [r for rs in others.values() for r in rs]).values())
    c = d.totals(rows)
    gh = d.github_totals(d.read_json(d.STATE / "github.json"))
    commits, _ = d.all_commits((d.load_git(), d.git_snapshots()))
    g = d.git_periods(commits or {}, datetime.datetime.now().timestamp())["all time"]
    my_events, other_events = d.load_tools()
    events = list(d.merge_events({e[d.E_ID]: e for e in my_events},
                                 [e for es in other_events.values() for e in es]).values())
    tools = d.tool_totals(events)
    ci = tools.get("local-ci", {})
    plan = d.load_plan()
    return {
        "date": datetime.date.today().isoformat(),
        "sessions": c["sessions"],
        "hours": round(c["active"] / 3600),
        "turns": c["turns"],
        "output": c["output"],
        "cacheHit": round(c["cache_hit"] or 0, 3),
        "prsOpened": gh["opened"],
        "prsMerged": gh["merged"],
        "ghCommits": gh["commits"],
        "added": g["added"],
        "removed": g["removed"],
        "repos": g["repos"],
        "ciRuns": ci.get("runs", 0),
        "ciPass": round(ci.get("pass_rate") or 0, 3),
        "autopilot": tools.get("autopilot", {}).get("sessions", 0),
        "started": len(plan.get("started", [])),
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--refresh", action="store_true",
                    help="first fetch GitHub's counts and sync with the other machines")
    ap.add_argument("--out", type=Path, default=OUT, help=f"where to write (default {OUT.name})")
    args = ap.parse_args()
    d = devstats()
    if args.refresh:
        d.run_github()
        if not (st := d.run_sync()).get("ok"):
            print(f"devstats-snapshot: sync failed ({st.get('msg')}); using what is here", file=sys.stderr)
    s = snapshot(d)
    args.out.write_text("// Written by tools/devstats-snapshot.py: all-time numbers from devstats, all machines.\n"
                   f"export default {json.dumps(s, indent=2)};\n")
    print(f"devstats-snapshot: wrote {args.out} ({s['date']})")


if __name__ == "__main__":
    main()
