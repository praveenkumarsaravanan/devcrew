#!/usr/bin/env python3
"""Tests for .apm/skills/pr-review/scripts/review-stats.py.

Run from the repository root:
  python3 evals/tests/test_review_stats.py

Standard library only. Each test writes its sample record files into a
temporary folder and runs the script as a subprocess.
"""
import json
import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPT = os.path.join(ROOT, ".apm", "skills", "pr-review", "scripts", "review-stats.py")


def finding(severity, posted_as, outcome):
    return {"severity": severity, "posted_as": posted_as, "outcome": outcome}


def run(directory, *args):
    return subprocess.run(
        [sys.executable, SCRIPT, "--dir", directory, *args],
        capture_output=True, text=True, check=False)


class ReviewStatsTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = self.tmp.name

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, name, data):
        with open(os.path.join(self.dir, name), "w", encoding="utf-8") as handle:
            if isinstance(data, str):
                handle.write(data)
            else:
                json.dump(data, handle)

    def stats(self, *args):
        result = run(self.dir, "--json", *args)
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def test_basic_numbers(self):
        self.write("2030-01.json", {"record_version": 1, "reviews": [
            {"skill_version": "1.0.0", "findings": [
                finding("critical", "blocker-request-changes", "fixed"),
                finding("medium", "follow-up-comment", "ticket-opened"),
                finding("low", "chat-only", "open")], "missed": []},
            {"skill_version": "1.0.0", "findings": [
                finding("critical", "blocker-request-changes", "disputed-wrong"),
                finding("medium", "follow-up-comment", "ignored")],
             "missed": [{"severity": "critical"}]},
            {"skill_version": "1.1.0", "findings": [
                finding("critical", "not-posted", "open")]},
        ]})
        stats = self.stats()
        self.assertEqual(stats["reviews"], {"total": 3, "per_skill_version": {"1.0.0": 2, "1.1.0": 1}})
        self.assertEqual(stats["findings_by_severity"], {"critical": 3, "low": 1, "medium": 2})
        self.assertEqual(stats["posting_mix"], {
            "blocker-request-changes": 2, "chat-only": 1, "follow-up-comment": 2, "not-posted": 1})
        self.assertEqual(stats["precision"], {"confirmed": 2, "disputed_wrong": 1, "value": 0.667})
        self.assertEqual(stats["misses"]["total"], 1)
        self.assertEqual(stats["misses"]["per_skill_version"], {"1.0.0": 1})

    def test_null_posted_as_and_outcome(self):
        # Sample: a record written before any decision, with explicit nulls.
        self.write("2030-02.json", {"record_version": 1, "reviews": [
            {"skill_version": None, "findings": [
                {"severity": "critical", "posted_as": None, "outcome": None},
                {"severity": None},
                {"severity": "low", "posted_as": "chat-only", "outcome": "open"}],
             "missed": [{"severity": None}]},
        ]})
        stats = self.stats()
        self.assertEqual(stats["posting_mix"], {"chat-only": 1, "not-posted": 2})
        self.assertEqual(stats["outcomes"], {"open": 3})
        self.assertEqual(stats["findings_by_severity"], {"critical": 1, "low": 1, "unknown": 1})
        self.assertEqual(stats["reviews"]["per_skill_version"], {"unknown": 1})
        self.assertEqual(stats["misses"]["per_severity"], {"unknown": 1})
        self.assertIsNone(stats["precision"]["value"])
        # The text form must not fail on mixed keys either.
        self.assertEqual(run(self.dir).returncode, 0)

    def test_month_file_that_is_not_an_object(self):
        # Sample: a bare list of reviews instead of {"reviews": [...]}.
        self.write("2030-03.json", [{"skill_version": "1.0.0", "findings": []}])
        result = run(self.dir)
        self.assertEqual(result.returncode, 1)
        self.assertIn("expected an object", result.stderr)
        self.assertEqual(result.stdout, "")

    def test_reviews_that_is_not_a_list_or_holds_non_objects(self):
        self.write("2030-03.json", {"record_version": 1, "reviews": "none"})
        self.assertEqual(run(self.dir).returncode, 1)
        self.write("2030-03.json", {"record_version": 1, "reviews": ["x"]})
        result = run(self.dir)
        self.assertEqual(result.returncode, 1)
        self.assertIn("must be an object", result.stderr)

    def test_invalid_json_and_missing_folder(self):
        self.write("2030-04.json", "{not json")
        self.assertEqual(run(self.dir).returncode, 1)
        self.assertEqual(run(os.path.join(self.dir, "missing")).returncode, 1)

    def test_since(self):
        self.write("2030-01.json", {"reviews": [{"skill_version": "1.0.0"}]})
        self.write("2030-02.json", {"reviews": [{"skill_version": "1.1.0"}]})
        self.assertEqual(self.stats("--since", "2030-02")["reviews"]["per_skill_version"], {"1.1.0": 1})
        for bad in ("2030", "2030-13", "2030-1", "30-01", "2030-01-15", "january"):
            result = run(self.dir, "--since", bad)
            self.assertEqual(result.returncode, 2, bad)
            self.assertIn("--since must be YYYY-MM", result.stderr)


if __name__ == "__main__":
    unittest.main()
