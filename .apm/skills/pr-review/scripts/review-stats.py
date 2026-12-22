#!/usr/bin/env python3
"""Compute the basic numbers from pr-review review records.

Usage:
  python3 review-stats.py [--dir PATH] [--since YYYY-MM] [--json]
  python3 review-stats.py --help

Reads every YYYY-MM.json file under --dir (default: .memory/reviews). Each file
holds {"record_version": 1, "reviews": [...]} as defined in
references/review-record.md. Only the Python standard library is used.

Output (text by default, JSON with --json):
  reviews               total reviews, and reviews per skill version
  findings_by_severity  critical / medium / low
  posting_mix           findings per posted_as value
  outcomes              findings per outcome value
  precision             confirmed / (confirmed + disputed-wrong), where
                        confirmed = fixed + ticket-opened + disputed-correct;
                        null when nothing has been confirmed or disputed-wrong
  misses                "missed" entries: total, per severity, per skill version

Exit codes:
  0  Numbers printed
  1  No record files found, or a file could not be parsed or is not a
     {"reviews": [...]} object
  2  Invalid arguments (including a --since value that is not YYYY-MM)

A null or missing "posted_as" counts as not-posted, a null or missing "outcome"
as open, and a null or missing "severity" as unknown.
"""
import argparse
import collections
import glob
import json
import os
import re
import sys

CONFIRMED = {"fixed", "ticket-opened", "disputed-correct"}


def load(directory, since):
    reviews = []
    paths = sorted(glob.glob(os.path.join(directory, "[0-9][0-9][0-9][0-9]-[0-9][0-9].json")))
    if since:
        paths = [p for p in paths if os.path.basename(p)[:7] >= since]
    if not paths:
        sys.stderr.write("No record files (YYYY-MM.json) found under %s\n" % directory)
        sys.exit(1)
    for path in paths:
        try:
            with open(path, encoding="utf-8") as handle:
                data = json.load(handle)
        except (OSError, ValueError) as error:
            sys.stderr.write("Cannot read %s: %s\n" % (path, error))
            sys.exit(1)
        if not isinstance(data, dict) or not isinstance(data.get("reviews", []), list):
            sys.stderr.write(
                "Cannot read %s: expected an object like {\"record_version\": 1, \"reviews\": [...]}\n" % path)
            sys.exit(1)
        for review in data.get("reviews", []):
            if not isinstance(review, dict):
                sys.stderr.write("Cannot read %s: every entry in \"reviews\" must be an object\n" % path)
                sys.exit(1)
            reviews.append(review)
    return reviews


def compute(reviews):
    by_version = collections.Counter()
    severity = collections.Counter()
    posting = collections.Counter()
    outcomes = collections.Counter()
    miss_severity = collections.Counter()
    miss_version = collections.Counter()
    for review in reviews:
        version = str(review.get("skill_version") or "unknown")
        by_version[version] += 1
        for finding in review.get("findings") or []:
            severity[finding.get("severity") or "unknown"] += 1
            posting[finding.get("posted_as") or "not-posted"] += 1
            outcomes[finding.get("outcome") or "open"] += 1
        for miss in review.get("missed") or []:
            miss_severity[miss.get("severity") or "unknown"] += 1
            miss_version[version] += 1
    confirmed = sum(outcomes[name] for name in CONFIRMED)
    wrong = outcomes["disputed-wrong"]
    precision = round(confirmed / (confirmed + wrong), 3) if confirmed + wrong else None
    return {
        "reviews": {"total": len(reviews), "per_skill_version": dict(sorted(by_version.items()))},
        "findings_by_severity": dict(sorted(severity.items())),
        "posting_mix": dict(sorted(posting.items())),
        "outcomes": dict(sorted(outcomes.items())),
        "precision": {"confirmed": confirmed, "disputed_wrong": wrong, "value": precision},
        "misses": {
            "total": sum(miss_severity.values()),
            "per_severity": dict(sorted(miss_severity.items())),
            "per_skill_version": dict(sorted(miss_version.items())),
        },
    }


def render(stats):
    def line(mapping):
        return ", ".join("%s: %s" % item for item in mapping.items()) or "none"

    precision = stats["precision"]
    value = "n/a (no confirmed or disputed-wrong findings yet)"
    if precision["value"] is not None:
        value = "%.3f (%d confirmed, %d disputed-wrong)" % (
            precision["value"], precision["confirmed"], precision["disputed_wrong"])
    return "\n".join([
        "Reviews: %d" % stats["reviews"]["total"],
        "  per skill version: " + line(stats["reviews"]["per_skill_version"]),
        "Findings by severity: " + line(stats["findings_by_severity"]),
        "Posting mix: " + line(stats["posting_mix"]),
        "Outcomes: " + line(stats["outcomes"]),
        "Precision: " + value,
        "Misses: %d" % stats["misses"]["total"],
        "  per severity: " + line(stats["misses"]["per_severity"]),
        "  per skill version: " + line(stats["misses"]["per_skill_version"]),
    ])


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dir", default=".memory/reviews", help="folder holding YYYY-MM.json record files")
    parser.add_argument("--since", metavar="YYYY-MM", help="only read files from this month on")
    parser.add_argument("--json", action="store_true", help="print JSON instead of text")
    args = parser.parse_args()
    if args.since and not re.fullmatch(r"[0-9]{4}-(0[1-9]|1[0-2])", args.since):
        parser.error("--since must be YYYY-MM, for example 2030-01 (got %r)" % args.since)
    stats = compute(load(args.dir, args.since))
    print(json.dumps(stats, indent=2) if args.json else render(stats))


if __name__ == "__main__":
    main()
