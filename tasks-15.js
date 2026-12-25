// Tasks for September (Days 169 to 188): Python scripts for regressions, then small models of computer architecture. Used by chapters-15.js and chapters-16.js.
// sv: 'py' marks a Python task: the checker goes below the solution, in one file.
const TASK15 = {};
{
// Four spaces in front of each line, but not inside a text in triple quotes
const indent = s => { let open = false; return s.split('\n').map(l => { const out = l && !open ? '    ' + l : l; if (l.split('"""').length % 2 === 0) open = !open; return out; }).join('\n'); };
const P = (n, design, body, top = '') => { TASK15[n] = {design, sv: 'py', tb: String.raw`# checker: paste this below your code, in the same file
import sys
${top}
checks = errors = 0


def check(what, call, want):
    """Run call() and compare. An exception counts as an error, it does not end the run."""
    global checks, errors
    checks += 1
    try:
        got = call()
    except (Exception, SystemExit) as e:
        got = f"{type(e).__name__}: {e}"
    if got != want:
        errors += 1
        if errors <= 5:
            print(f"ERROR {what}: got {got!r}, expected {want!r}")


def main():
${indent(body)}
    print(f"RESULT {'FAIL' if errors else 'PASS'} checks={checks} errors={errors}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())`}; };
const R = String.raw;

P(169, R`import re


def count_lines(path, word):
    """Number of lines of the file that contain word. Close the file."""
    return 0


def get_seed(text):
    """Seed as int from "... seed=123 ..." or "... +seed+123 ...". None if there is none.
    "reseed=5" is not a seed."""
    return None


def registers(text):
    """Lines such as "LOAD 0x04 RW" become {"LOAD": 4}. Several spaces are allowed.
    Everything from # to the end of the line is a comment. Other lines are ignored."""
    return {}`, R`folder = tempfile.mkdtemp()
log = os.path.join(folder, "sim.log")
with open(log, "w", encoding="utf-8") as f:
    f.write("UVM_INFO start\nUVM_ERROR a UVM_ERROR b\n\nUVM_ERROR last line without newline")
check("lines with UVM_ERROR", lambda: count_lines(log, "UVM_ERROR"), 2)
check("word that is not there", lambda: count_lines(log, "FATAL"), 0)
check("the dot is no wildcard", lambda: count_lines(log, "U.M"), 0)
check("seed=", lambda: get_seed("test=base seed=8123 waves=0"), 8123)
check("+seed+", lambda: get_seed("./sim +seed+77 +verbose"), 77)
check("seed at the beginning", lambda: get_seed("seed=5"), 5)
check("no seed", lambda: get_seed("speed 12, seeds are nice"), None)
check("reseed is none", lambda: get_seed("reseed=5"), None)
check("first a false one, then a real one", lambda: get_seed("reseed=5 seed=6"), 6)
text = """# name  address  access
CTRL   0x00 RW
LOAD 0x04    RW   # period - 1
#COUNT 0x08 RO
STATUS 0x0C W1C
BROKEN 12 RW
SCRATCH 0x1f RW"""
check("register map", lambda: registers(text), {"CTRL": 0, "LOAD": 4, "STATUS": 12, "SCRATCH": 31})
check("empty text", lambda: registers(""), {})`, 'import os\nimport tempfile');

P(170, R`import subprocess


def run(cmd, timeout):
    """Run cmd (a list, no shell). Return (status, output).
    status:  "OK"       return code 0
             "FAIL"     any other return code
             "TIMEOUT"  not finished after timeout seconds
             "MISSING"  the program does not exist
    output:  stdout and stderr together as text; "" for MISSING; for TIMEOUT it does not matter"""
    return "OK", ""`, R`py = sys.executable
check("good run", lambda: run([py, "-c", "print('hello')"], 20), ("OK", "hello\n"))
check("bad return code", lambda: run([py, "-c", "import sys; print('x'); sys.exit(3)"], 20), ("FAIL", "x\n"))
check("stderr is not lost", lambda: "boom" in run([py, "-c", "raise ValueError('boom')"], 20)[1], True)
check("order of stdout and stderr", lambda: run([py, "-c", "import sys; print('1', flush=True); print('2', file=sys.stderr, flush=True); print('3')"], 20)[1], "1\n2\n3\n")
start = time.time()
check("timeout", lambda: run([py, "-c", "import time; time.sleep(8)"], 1)[0], "TIMEOUT")
check("and it really stopped", lambda: time.time() - start < 5, True)
check("missing program", lambda: run(["no_such_simulator_42"], 5), ("MISSING", ""))
check("no shell: the ; stays text", lambda: run([py, "-c", "import sys; print(sys.argv[1])", "a; echo b"], 20), ("OK", "a; echo b\n"))`, 'import time');

P(171, R`import re


def parse_log(text):
    """Return a dict:
    "errors": number of lines that BEGIN with UVM_ERROR or UVM_FATAL.
              The summary at the end ("UVM_ERROR :    3") does not count.
    "first":  the ID in the first of these lines, for example "SB_DATA", or None
    "status": "PASS" only if there is a line "RESULT PASS checks=N errors=0" with N > 0,
              and errors is 0. "FAIL" if there are errors or a line "RESULT FAIL".
              Otherwise "INCOMPLETE": the run ended without a verdict."""
    return {"errors": 0, "first": None, "status": "PASS"}`, R`good = """UVM_INFO tb.sv(12) @ 0: reporter [RNTST] Running test base_test...
UVM_INFO sb.sv(50) @ 900: env.sb [SB] no UVM_ERROR so far
--- UVM Report Summary ---
UVM_ERROR :    0
UVM_FATAL :    0
RESULT PASS checks=250 errors=0
"""
bad = """UVM_INFO tb.sv(12) @ 0: reporter [RNTST] Running test base_test...
UVM_ERROR sb.sv(41) @ 41870: env.sb [SB_DATA] R 10 = 11, expected 22
UVM_ERROR sb.sv(77) @ 50000: env.sb [SB_LEFT] 3 items left [see log]
UVM_ERROR :    2
RESULT FAIL checks=250 errors=2
"""
check("good log", lambda: parse_log(good), {"errors": 0, "first": None, "status": "PASS"})
check("bad log", lambda: parse_log(bad), {"errors": 2, "first": "SB_DATA", "status": "FAIL"})
check("killed run", lambda: parse_log(good.split("---")[0]), {"errors": 0, "first": None, "status": "INCOMPLETE"})
check("empty log", lambda: parse_log(""), {"errors": 0, "first": None, "status": "INCOMPLETE"})
check("no comparison is no pass", lambda: parse_log("RESULT PASS checks=0 errors=0\n")["status"], "INCOMPLETE")
check("errors beat RESULT PASS", lambda: parse_log(bad.replace("FAIL", "PASS").replace("errors=2", "errors=0"))["status"], "FAIL")
check("only RESULT FAIL", lambda: parse_log("RESULT FAIL checks=9 errors=1")["status"], "FAIL")
check("fatal", lambda: parse_log("UVM_FATAL @ 0: reporter [NOVIF] no interface\n"), {"errors": 1, "first": "NOVIF", "status": "FAIL"})
check("verdict quoted in a message", lambda: parse_log("UVM_INFO @ 0: r [X] wait for RESULT PASS checks=1 errors=0\n")["status"], "INCOMPLETE")`);

P(172, R`import argparse


def positive(text):
    """Type for argparse: an int of at least 1. Otherwise raise argparse.ArgumentTypeError."""
    return int(text)


def make_parser():
    """regress.py [--seeds N | --seed S] [--jobs J] [--waves] test [test ...]
    N and J: at least 1, both 1 if not given. S: any int, None if not given.
    --seeds and --seed exclude each other."""
    p = argparse.ArgumentParser(prog="regress.py")
    p.add_argument("tests", nargs="+", help="names of the tests")
    return p


def runs(args):
    """List of (test, seed). With --seed: this seed for each test.
    Otherwise the seeds 1 to N for each test, test by test."""
    return []`, R`def parse(line):
    with contextlib.redirect_stderr(io.StringIO()):
        return make_parser().parse_args(line.split())

def code(line):
    try:
        parse(line)
    except SystemExit as e:
        return e.code
    return "accepted"

check("defaults", lambda: vars(parse("base")), {"tests": ["base"], "seeds": 1, "seed": None, "jobs": 1, "waves": False})
check("all options", lambda: vars(parse("--seeds 5 --jobs 4 --waves a b")), {"tests": ["a", "b"], "seeds": 5, "seed": None, "jobs": 4, "waves": True})
check("seeds for two tests", lambda: runs(parse("--seeds 2 a b")), [("a", 1), ("a", 2), ("b", 1), ("b", 2)])
check("one fixed seed", lambda: runs(parse("--seed 8123 a b")), [("a", 8123), ("b", 8123)])
check("seed 0 is a seed", lambda: runs(parse("--seed 0 a")), [("a", 0)])
check("no test", lambda: code("--seeds 3"), 2)
check("--seeds 0", lambda: code("--seeds 0 a"), 2)
check("--jobs -1", lambda: code("--jobs -1 a"), 2)
check("--seeds many", lambda: code("--seeds many a"), 2)
check("both", lambda: code("--seed 1 --seeds 2 a"), 2)`, 'import contextlib\nimport io');

P(173, R`# signature(message) makes messages with the same cause equal:
#   - hexadecimal numbers such as 0x1F and decimal numbers become #
#   - several spaces become one, spaces at the ends disappear
#   - everything else stays
# signature("R  0x10 = 17, expected 18 ") == "R # = #, expected #"
#
# Write the TEST for it. It gets a version of signature and must raise
# AssertionError if this version is wrong. The checker sends you one good
# version and six broken ones.


def test_signature(signature):
    assert signature("abc") == "abc"`, R`def good(m):
    return re.sub(r"\s+", " ", re.sub(r"\b(0x[0-9a-fA-F]+|\d+)\b", "#", m)).strip()

broken = {
    "only the first number": lambda m: re.sub(r"\s+", " ", re.sub(r"\b(0x[0-9a-fA-F]+|\d+)\b", "#", m, count=1)).strip(),
    "no hex": lambda m: re.sub(r"\s+", " ", re.sub(r"\b\d+\b", "#", m)).strip(),
    "only hex with small letters": lambda m: re.sub(r"\s+", " ", re.sub(r"\b(0x[0-9a-f]+|\d+)\b", "#", m)).strip(),
    "spaces stay": lambda m: re.sub(r"\b(0x[0-9a-fA-F]+|\d+)\b", "#", m).strip(),
    "spaces at the ends stay": lambda m: re.sub(r"\s+", " ", re.sub(r"\b(0x[0-9a-fA-F]+|\d+)\b", "#", m)),
    "all in small letters": lambda m: good(m).lower(),
}

def verdict(version):
    try:
        test_signature(version)
    except AssertionError:
        return "rejected"
    return "accepted"

check("good version", lambda: verdict(good), "accepted")
for name, version in broken.items():
    check(name, lambda: verdict(version), "rejected")`, 'import re');

P(174, R`import random


def make_seeds(n, base, fixed=()):
    """List of n different seeds between 1 and 2**31 - 1.
    First the ones in fixed (at most n, in their order, each only once),
    then random ones that follow from base: the same base gives the same list.
    The global generator of the module random must not be touched."""
    return list(range(1, n + 1))


def command(test, seed):
    """Command as a list: ./sim, +UVM_TESTNAME=<test>, +verilator+seed+<seed>"""
    return ["./sim"]


def rerun_line(test, seed, commit):
    """The line for the report with which anybody can repeat the run:
    git checkout <commit> && python3 regress.py --seed <seed> <test>"""
    return ""`, R`random.seed(1)
state = random.getstate()
check("number", lambda: len(make_seeds(50, 7)), 50)
check("all different", lambda: len(set(make_seeds(50, 7))), 50)
check("the same base", lambda: make_seeds(20, 7) == make_seeds(20, 7), True)
check("another base", lambda: make_seeds(20, 7) == make_seeds(20, 8), False)
check("range", lambda: all(1 <= s < 2**31 for s in make_seeds(200, 3)), True)
check("not only small ones", lambda: max(make_seeds(50, 3)) > 1000000, True)
check("fixed seeds first", lambda: make_seeds(5, 7, [8123, 42])[:2], [8123, 42])
check("n counts the fixed ones", lambda: len(make_seeds(5, 7, [8123, 42])), 5)
check("a fixed one given twice", lambda: make_seeds(3, 7, [42, 42, 9])[:2], [42, 9])
check("more fixed than n", lambda: make_seeds(2, 7, [5, 6, 7]), [5, 6])
first = next(iter(make_seeds(3, 7)), 0)
check("no double with a fixed one", lambda: len(set(make_seeds(3, 7, [first]))), 3)
check("global generator untouched", lambda: random.getstate() == state, True)
check("command", lambda: command("reset_test", 12), ["./sim", "+UVM_TESTNAME=reset_test", "+verilator+seed+12"])
check("line for the report", lambda: rerun_line("reset_test", 12, "91b0d3f"), "git checkout 91b0d3f && python3 regress.py --seed 12 reset_test")`);

P(175, R`from concurrent.futures import ThreadPoolExecutor


def run_all(jobs, worker, n):
    """Call worker(job) for each job, at most n at the same time.
    Return the results in the order of jobs, no matter which finishes first.
    If a worker raises an exception, its result is ("ERROR", text of the exception),
    and all others go on."""
    return []`, R`lock = threading.Lock()
load = {"now": 0, "peak": 0}

def worker(job):
    name, seconds = job
    with lock:
        load["now"] += 1
        load["peak"] = max(load["peak"], load["now"])
    try:
        time.sleep(seconds)
        if name == "bad":
            raise RuntimeError("license server")
        return ("PASS", name)
    finally:
        with lock:
            load["now"] -= 1

jobs = [("a", 0.4), ("b", 0.1), ("bad", 0.1), ("c", 0.3), ("d", 0.1), ("e", 0.2)]
want = [("PASS", "a"), ("PASS", "b"), ("ERROR", "license server"), ("PASS", "c"), ("PASS", "d"), ("PASS", "e")]
start = time.time()
check("results in the order of the jobs", lambda: run_all(jobs, worker, 3), want)
took = time.time() - start
check("really parallel", lambda: 0.3 < took < 1.0, True)
check("three at the same time", lambda: load["peak"], 3)
load["peak"] = 0
check("one at a time", lambda: run_all(jobs[:3], worker, 1), want[:3])
check("then never two", lambda: load["peak"], 1)
check("no jobs", lambda: run_all([], worker, 4), [])
check("the first one fails", lambda: run_all([("bad", 0), ("x", 0)], worker, 2), [("ERROR", "license server"), ("PASS", "x")])`, 'import threading\nimport time');

P(176, R`def summarize(results):
    """results: list of dicts with the keys test, seed, status, time, first.
    Return {"total": ..., "passed": ..., "groups": [...]}.
    A group is (first, number of runs, test, seed) for all runs whose status is not PASS
    and that have the same first. test and seed belong to the SHORTEST run of the group.
    Largest group first; if equal, in the order of the alphabet."""
    return {"total": 0, "passed": 0, "groups": []}


def exit_code(summary):
    """0 only if at least one run took place and all have passed, otherwise 1."""
    return 0


def to_text(summary):
    """First line:  3 of 5 passed
    Then for each group:  2x SB_DATA  python3 regress.py --seed 7 base"""
    return ""`, R`def r(test, seed, status, secs, first=None):
    return {"test": test, "seed": seed, "status": status, "time": secs, "first": first}

runs = [r("base", 1, "PASS", 10), r("base", 2, "FAIL", 50, "SB_DATA"), r("reset", 3, "FAIL", 30, "TIMEOUT"),
        r("base", 7, "FAIL", 20, "SB_DATA"), r("err", 4, "PASS", 11), r("err", 5, "INCOMPLETE", 12, "KILLED"),
        r("strobe", 9, "FAIL", 70, "SB_DATA")]
want = {"total": 7, "passed": 2, "groups": [("SB_DATA", 3, "base", 7), ("KILLED", 1, "err", 5), ("TIMEOUT", 1, "reset", 3)]}
copy = [dict(x) for x in runs]
check("summary", lambda: summarize(runs), want)
check("the input is unchanged", lambda: runs == copy, True)
check("all good", lambda: summarize(runs[:1]), {"total": 1, "passed": 1, "groups": []})
check("failures give 1", lambda: exit_code(want), 1)
check("all good gives 0", lambda: exit_code({"total": 1, "passed": 1, "groups": []}), 0)
check("nothing ran gives 1", lambda: exit_code(summarize([])), 1)
check("text", lambda: to_text(want).rstrip("\n").split("\n"), ["2 of 7 passed",
      "3x SB_DATA  python3 regress.py --seed 7 base",
      "1x KILLED  python3 regress.py --seed 5 err",
      "1x TIMEOUT  python3 regress.py --seed 3 reset"])
check("text without failures", lambda: to_text({"total": 1, "passed": 1, "groups": []}).strip(), "1 of 1 passed")`);

P(177, R`def merge(runs):
    """runs: list of dicts bin -> hits. Return one dict with the sums.
    A bin may be missing in some runs. The inputs stay unchanged."""
    return {}


def percent(bins, excluded=()):
    """Bins with at least one hit in percent, one digit after the point.
    Excluded bins count neither above nor below. 0.0 if no bin is left."""
    return 0.0


def rank(runs):
    """runs: dict seed -> dict of bins. Return the seeds that are needed:
    always take the seed that adds the most new bins, if equal the smaller seed.
    Stop when no seed adds anything."""
    return list(runs)`, R`a = {"R0": 3, "R1": 0, "W0": 0, "W1": 0}
b = {"R0": 1, "R1": 2, "W0": 0, "X": 5}
check("merge", lambda: merge([a, b]), {"R0": 4, "R1": 2, "W0": 0, "W1": 0, "X": 5})
check("inputs unchanged", lambda: (a["R0"], len(b)), (3, 4))
check("no runs", lambda: merge([]), {})
check("one run gives a new dict", lambda: merge([a]) is a, False)
check("percent", lambda: percent({"R0": 4, "R1": 2, "W0": 0}), 66.7)
check("percent with exclusions", lambda: percent({"R0": 4, "R1": 2, "W0": 0}, ["W0", "R1"]), 100.0)
check("exclusion that does not exist", lambda: percent({"R0": 0, "R1": 2}, ["OLD"]), 50.0)
check("nothing left", lambda: percent({"W0": 0}, ["W0"]), 0.0)
runs = {5: {"a": 1, "b": 1}, 3: {"a": 9, "b": 0, "c": 1}, 8: {"a": 1, "b": 1, "d": 2}, 9: {"d": 1, "c": 1, "e": 0}}
check("ranking", lambda: rank(runs), [8, 3])
check("equal: the smaller seed", lambda: rank({7: {"x": 1}, 2: {"x": 4}}), [2])
check("no hits at all", lambda: rank({1: {"a": 0}}), [])`);

P(178, R`import os
import time


class ConfigError(Exception):
    pass


def load_config(path):
    """Lines "name = value", empty lines and lines with # at the beginning are ignored.
    Return a dict of texts. Raise ConfigError with a text that helps:
      file missing:  <path>: not found
      bad line:      <path>:<line number>: expected name = value
    Other exceptions, for example a missing permission, go through unchanged."""
    return {}


def write_report(path, text):
    """First write to path + ".tmp", then os.replace. So path never holds half a report."""
    pass


def retry(call, times, wait, errors=(OSError,)):
    """Return call(). If it raises one of errors: sleep wait seconds, try again,
    at most times calls in total. After the last one the exception goes through.
    All other exceptions go through at once."""
    return None`, R`folder = tempfile.mkdtemp()
cfg = os.path.join(folder, "regress.cfg")
with open(cfg, "w") as f:
    f.write("# regression\nseeds = 20\n\nopts = +a=1 +b=2\n")

def error_of(call):
    try:
        call()
    except Exception as e:
        return type(e).__name__, str(e)
    return "no exception"

check("good file", lambda: load_config(cfg), {"seeds": "20", "opts": "+a=1 +b=2"})
gone = os.path.join(folder, "gone.cfg")
check("missing file", lambda: error_of(lambda: load_config(gone)), ("ConfigError", gone + ": not found"))
broken = os.path.join(folder, "broken.cfg")
with open(broken, "w") as f:
    f.write("seeds = 20\n\njobs 4\n")
check("bad line", lambda: error_of(lambda: load_config(broken)), ("ConfigError", broken + ":3: expected name = value"))
check("a folder is another problem", lambda: error_of(lambda: load_config(folder))[0] in ("IsADirectoryError", "PermissionError"), True)
rep = os.path.join(folder, "report.txt")
write_report(rep, "old")
write_report(rep, "new")
check("report", lambda: open(rep).read(), "new")
check("no .tmp left", lambda: os.path.exists(rep + ".tmp"), False)
calls = []

def shaky(good_at, exc):
    calls.clear()
    def f():
        calls.append(1)
        if len(calls) < good_at:
            raise exc("try " + str(len(calls)))
        return "done"
    return f

check("third time lucky", lambda: (retry(shaky(3, OSError), 3, 0.01), len(calls)), ("done", 3))
check("given up", lambda: (error_of(lambda: retry(shaky(9, OSError), 3, 0.01)), len(calls)), (("OSError", "try 3"), 3))
check("a bug is not repeated", lambda: (error_of(lambda: retry(shaky(9, KeyError), 3, 0.01))[0], len(calls)), ("KeyError", 1))`, 'import tempfile');

/* Computer architecture */
P(179, R`def sext(value, bits):
    """Read the lowest bits of value as a two's complement number."""
    return value


def decode(word):
    """RV32I. Return (name, rd, rs1, rs2, imm); None for what the format does not have.
    Formats, from bit 31 down to 0:
      R  funct7[7] rs2[5] rs1[5] funct3[3] rd[5] 0110011      add: f3=0 f7=0    sub: f3=0 f7=0x20
      I  imm[11:0]        rs1[5] funct3[3] rd[5] 0010011      addi: f3=0
      I  imm[11:0]        rs1[5] funct3[3] rd[5] 0000011      lw: f3=2
      S  imm[11:5] rs2[5] rs1[5] funct3[3] imm[4:0] 0100011   sw: f3=2
      B  imm[12|10:5] rs2[5] rs1[5] funct3[3] imm[4:1|11] 1100011   beq: f3=0
    Everything else: ("unknown", None, None, None, None)"""
    return ("unknown", None, None, None, None)`, R`check("sext 0xFFF", lambda: sext(0xFFF, 12), -1)
check("sext 0x7FF", lambda: sext(0x7FF, 12), 2047)
check("sext ignores the upper bits", lambda: sext(0xF001, 12), 1)
check("add x3, x1, x2", lambda: decode(0x002081B3), ("add", 3, 1, 2, None))
check("sub x5, x6, x7", lambda: decode(0x407302B3), ("sub", 5, 6, 7, None))
check("addi x1, x0, 5", lambda: decode(0x00500093), ("addi", 1, 0, None, 5))
check("addi x2, x2, -16", lambda: decode(0xFF010113), ("addi", 2, 2, None, -16))
check("lw x10, 8(x2)", lambda: decode(0x00812503), ("lw", 10, 2, None, 8))
check("sw x10, -4(x8)", lambda: decode(0xFEA42E23), ("sw", None, 8, 10, -4))
check("beq x1, x2, +8", lambda: decode(0x00208463), ("beq", None, 1, 2, 8))
check("beq x0, x0, -4", lambda: decode(0xFE000EE3), ("beq", None, 0, 0, -4))
check("beq x5, x6, +2048", lambda: decode(0x006280E3), ("beq", None, 5, 6, 2048))
check("all zeros is illegal", lambda: decode(0), ("unknown", None, None, None, None))
check("mul is not RV32I", lambda: decode(0x022081B3)[0], "unknown")`);

P(181, R`# An instruction is (name, rd, sources), for example ("add", 3, (1, 2)).
# rd is None if nothing is written (sw, beq). x0 is always 0 and never a dependency.


def raw_pairs(program):
    """All pairs (i, j): instruction j reads a register whose LAST write before j is in i."""
    return []


def cycles(program):
    """Clocks for a pipeline IF ID EX MEM WB without forwarding. The register file is
    written in the first half of a clock and read in the second half, so ID may be in
    the same clock as the WB of the producer. All in order, one instruction per stage.
    No branches here."""
    return len(program)`, R`add = ("add", 3, (1, 2))
use = ("sub", 5, (3, 4))
nop = ("addi", 0, (0,))
check("pairs", lambda: raw_pairs([add, use]), [(0, 1)])
check("only the last write counts", lambda: raw_pairs([add, ("lw", 3, (9,)), use]), [(1, 2)])
check("x0 is no dependency", lambda: raw_pairs([nop, ("add", 6, (0, 0))]), [])
check("two sources", lambda: raw_pairs([add, ("lw", 4, (9,)), use]), [(0, 2), (1, 2)])
check("the same register twice is one pair", lambda: raw_pairs([add, ("add", 7, (3, 3))]), [(0, 1)])
check("reads itself", lambda: raw_pairs([("addi", 1, (1,)), ("addi", 1, (1,))]), [(0, 1)])
check("a store writes nothing", lambda: raw_pairs([("sw", None, (3, 1)), use]), [])
check("empty", lambda: cycles([]), 0)
check("one", lambda: cycles([add]), 5)
check("independent", lambda: cycles([nop] * 6), 10)
check("distance 1: two stalls", lambda: cycles([add, use]), 8)
check("distance 2: one stall", lambda: cycles([add, nop, use]), 8)
check("distance 3: no stall", lambda: cycles([add, nop, nop, use]), 8)
check("a chain", lambda: cycles([("addi", 1, (1,))] * 4), 14)
check("one stall also helps the next", lambda: cycles([add, use, ("or", 6, (3, 3))]), 9)`);

TASK15[182] = {sv: false, design: `// Forwarding and hazard unit for the pipeline IF ID EX MEM WB
module hazard (
  input  logic [4:0] ex_rs1, ex_rs2,        // the instruction in EX needs these
  input  logic [4:0] mem_rd, wb_rd,         // destination in MEM and in WB
  input  logic       mem_we, wb_we,         // do they write a register?
  input  logic [4:0] id_rs1, id_rs2,        // the instruction in ID needs these
  input  logic [4:0] ex_rd,
  input  logic       ex_load,               // a load is in EX
  output logic [1:0] fwd_a, fwd_b,          // 0: register file, 1: from WB, 2: from MEM
  output logic       stall                  // hold IF and ID, bubble into EX
);
  // your code

endmodule`, tb: svTB(`module tb;
  logic [4:0] ex_rs1, ex_rs2, mem_rd, wb_rd, id_rs1, id_rs2, ex_rd;
  logic mem_we, wb_we, ex_load, stall;
  logic [1:0] fwd_a, fwd_b;
  hazard dut (.*);`, `  initial begin
    int wa, wb, ws;
    // directed: names tell which rule is broken
    {ex_rs1, ex_rs2, mem_rd, wb_rd, id_rs1, id_rs2, ex_rd} = {5'd1, 5'd2, 5'd1, 5'd2, 5'd0, 5'd0, 5'd0};
    {mem_we, wb_we, ex_load} = 3'b110;
    #1 expect_eq("a from MEM", int'(fwd_a), 2);
    expect_eq("b from WB", int'(fwd_b), 1);
    mem_rd = 1; wb_rd = 1;
    #1 expect_eq("both write: the newer one, MEM", int'(fwd_a), 2);
    mem_we = 0;
    #1 expect_eq("MEM does not write (a store)", int'(fwd_a), 1);
    wb_we = 0;
    #1 expect_eq("nobody writes", int'(fwd_a), 0);
    {ex_rs1, mem_rd, wb_rd, mem_we, wb_we} = {5'd0, 5'd0, 5'd0, 2'b11};
    #1 expect_eq("x0 is never forwarded", int'(fwd_a), 0);
    {id_rs1, id_rs2, ex_rd, ex_load} = {5'd4, 5'd7, 5'd7, 1'b1};
    #1 expect_eq("load, then use in rs2", int'(stall), 1);
    ex_load = 0;
    #1 expect_eq("no load, no stall", int'(stall), 0);
    {id_rs1, id_rs2, ex_rd, ex_load} = {5'd0, 5'd0, 5'd0, 1'b1};
    #1 expect_eq("load to x0", int'(stall), 0);
    // random, with few register numbers so that they often meet
    for (int i = 0; i < 2000; i++) begin
      ex_rs1 = 5'($urandom_range(0, 3)); ex_rs2 = 5'($urandom_range(0, 3));
      mem_rd = 5'($urandom_range(0, 3)); wb_rd = 5'($urandom_range(0, 3));
      id_rs1 = 5'($urandom_range(0, 3)); id_rs2 = 5'($urandom_range(0, 3));
      ex_rd = 5'($urandom_range(0, 3));
      {mem_we, wb_we, ex_load} = 3'($urandom);
      wa = (ex_rs1 == 0) ? 0 : (mem_we && mem_rd == ex_rs1) ? 2 : (wb_we && wb_rd == ex_rs1) ? 1 : 0;
      wb = (ex_rs2 == 0) ? 0 : (mem_we && mem_rd == ex_rs2) ? 2 : (wb_we && wb_rd == ex_rs2) ? 1 : 0;
      ws = int'(ex_load && ex_rd != 0 && (ex_rd == id_rs1 || ex_rd == id_rs2));
      #1 expect_eq("random fwd_a", int'(fwd_a), wa);
      expect_eq("random fwd_b", int'(fwd_b), wb);
      expect_eq("random stall", int'(stall), ws);
    end`)};

P(183, R`# outcomes is a text such as "TTTN": T = branch taken, N = not taken.


def one_bit(outcomes, last="N"):
    """Number of wrong predictions. Prediction: the same as last time."""
    return 0


def two_bit(outcomes, state=1):
    """Number of wrong predictions with a counter from 0 to 3.
    0 and 1 predict N, 2 and 3 predict T. Taken: up by one, not taken: down by one.
    The counter stops at 0 and at 3."""
    return 0


def table(trace, bits):
    """trace: list of (pc, outcome). 2**bits two-bit counters, all begin with 1.
    The index is pc bits [bits+1:2], since instructions have 4 bytes.
    Return the number of wrong predictions."""
    return 0`, R`check("1 bit, always taken", lambda: one_bit("TTTT"), 1)
check("1 bit, loop twice", lambda: one_bit("TTTNTTTN"), 4)
check("1 bit, alternating", lambda: one_bit("TNTNTN"), 6)
check("2 bit, always taken", lambda: two_bit("TTTT"), 1)
check("2 bit, loop twice", lambda: two_bit("TTTNTTTN"), 3)
check("2 bit, upper end", lambda: two_bit("TTTTTTNNNN"), 3)
check("2 bit, lower end", lambda: two_bit("NNNNNNTTTT"), 2)
check("2 bit, alternating from 1", lambda: two_bit("TNTNTN"), 6)
check("2 bit, alternating from 3", lambda: two_bit("TNTNTN", 3), 3)
check("empty", lambda: (one_bit(""), two_bit("")), (0, 0))
loop = [(0x100, "T"), (0x104, "N")] * 10
check("two branches, two counters", lambda: table(loop, 4), 1)
clash = [(0x100, "T"), (0x110, "N")] * 10
check("two branches share one counter", lambda: table(clash, 2), 20)
check("with one bit more they do not", lambda: table(clash, 3), 1)`);

P(184, R`def split(addr, size, block):
    """Direct mapped cache with size bytes and block bytes per line, both powers of 2.
    Return (tag, index, offset)."""
    return (0, 0, 0)


def misses(addrs, size, block):
    """Number of misses for the list of addresses. The cache is empty at the beginning."""
    return 0


def tag_bits(size, block, width=32):
    """How many bits of an address of this width belong to the tag?"""
    return 0`, R`check("split", lambda: split(0x1234, 1024, 16), (4, 35, 4))
check("split of the last byte", lambda: split(0xFFFFFFFF, 4096, 64), (0xFFFFF, 63, 63))
check("one line only", lambda: split(0x47, 16, 16), (4, 0, 7))
check("first access always misses", lambda: misses([0], 64, 16), 1)
check("the same block", lambda: misses([0, 4, 8, 12], 64, 16), 1)
check("next block", lambda: misses([12, 16], 64, 16), 2)
check("conflict: same line, other tag", lambda: misses([0, 64, 0, 64], 64, 16), 4)
check("twice as large", lambda: misses([0, 64, 0, 64], 128, 16), 2)
check("an array, twice", lambda: misses(list(range(0, 64, 4)) * 2, 64, 16), 4)
check("an array, too large", lambda: misses(list(range(0, 128, 4)) * 2, 64, 16), 16)
check("tag bits", lambda: tag_bits(1024, 16), 22)
check("tag bits, 32 KB, 64 bytes", lambda: tag_bits(32768, 64), 17)`);

P(185, R`def misses(addrs, size, block, ways):
    """Set associative cache with LRU: number of misses, empty at the beginning.
    ways = 1 is direct mapped. ways = size // block is fully associative."""
    return 0


def amat(hit_time, levels, memory):
    """Average time of an access. levels: list of (miss rate, hit time of the NEXT level),
    without the last one, which is the memory with its miss rate:
    amat(1, [(0.1, 10)], (0.2, 100)) = 1 + 0.1 * (10 + 0.2 * 100) = 4.0"""
    return 0.0`, R`check("conflict with 1 way", lambda: misses([0, 64, 0, 64], 64, 16, 1), 4)
check("none with 2 ways", lambda: misses([0, 64, 0, 64], 64, 16, 2), 2)
check("three blocks, 2 ways", lambda: misses([0, 64, 128, 0, 64, 128], 64, 16, 2), 6)
check("a hit makes it new again", lambda: misses([0, 64, 0, 128, 0], 64, 16, 2), 3)
check("the oldest one goes", lambda: misses([0, 64, 0, 128, 64], 64, 16, 2), 4)
check("the sets are separate", lambda: misses([0, 16, 0, 16], 64, 16, 2), 2)
check("fully associative", lambda: misses([0, 64, 128, 192, 0], 64, 16, 4), 4)
rnd = random.Random(4)
trace = [rnd.randrange(0, 1024, 4) for _ in range(3000)]
check("random, 1 way", lambda: misses(trace, 512, 32, 1), REF(trace, 512, 32, 1))
check("random, 4 ways", lambda: misses(trace, 512, 32, 4), REF(trace, 512, 32, 4))
check("one level", lambda: round(amat(1, [], (0.05, 100)), 6), 6.0)
check("two levels", lambda: round(amat(1, [(0.1, 10)], (0.2, 100)), 6), 4.0)
check("three levels", lambda: round(amat(1, [(0.1, 10), (0.4, 30)], (0.5, 200)), 6), 7.2)`, `import random


def REF(addrs, size, block, ways):
    # slow, with time stamps, written in another way on purpose
    sets, last, n = size // block // ways, {}, 0
    for t, a in enumerate(addrs):
        b = a // block
        if b not in last:
            n += 1
            same = [x for x in last if x % sets == b % sets]
            if len(same) == ways:
                del last[min(same, key=last.get)]
        last[b] = t
    return n`);

P(186, R`def traffic(ops, size, block, policy):
    """Direct mapped cache, empty at the beginning. ops: list of ("R" or "W", address).
    Return (blocks read from memory, writes to memory).
    policy "WT": write through, no write allocate. Each W is one write to memory.
                 A W that misses does not bring the block into the cache.
    policy "WB": write back, write allocate. A W that misses first reads the block.
                 A dirty block costs one write when it is evicted. At the end
                 all dirty blocks are written back, too (flush)."""
    return (0, 0)`, R`w = [("W", 0)] * 10
check("WT: each write goes to memory", lambda: traffic(w, 64, 16, "WT"), (0, 10))
check("WB: one read, one write at the end", lambda: traffic(w, 64, 16, "WB"), (1, 1))
check("only reads are never dirty", lambda: traffic([("R", 0), ("R", 64)], 64, 16, "WB"), (2, 0))
check("WT: no allocate", lambda: traffic([("W", 0), ("R", 0), ("R", 4)], 64, 16, "WT"), (1, 1))
check("WT: write hit, then read hit", lambda: traffic([("R", 0), ("W", 4), ("R", 4)], 64, 16, "WT"), (1, 1))
check("WB: dirty block is evicted", lambda: traffic([("W", 0), ("R", 64), ("R", 0)], 64, 16, "WB"), (3, 1))
check("WB: clean again after eviction", lambda: traffic([("W", 0), ("R", 64), ("R", 0), ("R", 64)], 64, 16, "WB"), (4, 1))
check("WB: read, then write makes it dirty", lambda: traffic([("R", 0), ("W", 0), ("R", 64)], 64, 16, "WB"), (2, 1))
check("WB: a read hit does not clean", lambda: traffic([("W", 0), ("R", 0), ("R", 64)], 64, 16, "WB"), (2, 1))
fill = [("W", a) for a in range(0, 64, 4)]
check("fill 64 bytes, WT", lambda: traffic(fill, 64, 16, "WT"), (0, 16))
check("fill 64 bytes, WB", lambda: traffic(fill, 64, 16, "WB"), (4, 4))
check("two dirty lines are flushed", lambda: traffic([("W", 0), ("W", 16)], 64, 16, "WB"), (2, 2))`);

P(187, R`class Fault(Exception):
    pass


class Mmu:
    """Pages of 4096 bytes. table: dict virtual page -> (physical page, writable).
    The TLB holds the last entries used, with LRU."""

    def __init__(self, table, entries):
        self.table = table
        self.entries = entries
        self.hits = 0
        self.walks = 0        # accesses to the page table, also if they end in a fault

    def translate(self, vaddr, write=False):
        """Return the physical address. Raise Fault("page") if the page is not in the
        table (nothing gets into the TLB then), and Fault("write") if a read only page
        is written. The rights are checked with a TLB hit, too."""
        return vaddr

    def flush(self):
        """Empty the TLB, for example after a change of the page table."""`, R`def fault(call):
    try:
        return call()
    except Fault as e:
        return "Fault " + str(e)

table = {0: (7, True), 1: (3, False), 2: (9, True), 5: (0, True)}
m = Mmu(table, 2)
check("page 0", lambda: hex(m.translate(0x0ABC)), "0x7abc")
check("page 1", lambda: hex(m.translate(0x1004)), "0x3004")
check("page 5 is physical page 0", lambda: hex(Mmu(table, 2).translate(0x5010)), "0x10")
check("two walks, no hit", lambda: (m.walks, m.hits), (2, 0))
check("page 0 again", lambda: hex(m.translate(0x0FFF, write=True)), "0x7fff")
check("now a hit", lambda: (m.walks, m.hits), (2, 1))
check("page 2 pushes out page 1", lambda: hex(m.translate(0x2000)), "0x9000")
check("page 0 still there", lambda: (hex(m.translate(0x0)), m.walks, m.hits), ("0x7000", 3, 2))
check("page 1 is gone", lambda: (hex(m.translate(0x1000)), m.walks, m.hits), ("0x3000", 4, 2))
check("write to read only, TLB hit", lambda: fault(lambda: m.translate(0x1000, write=True)), "Fault write")
check("page not there", lambda: fault(lambda: m.translate(0x4000)), "Fault page")
walks = m.walks
check("a fault does not get into the TLB", lambda: (fault(lambda: m.translate(0x4000)), m.walks - walks), ("Fault page", 1))
table[1] = (8, True)
check("old entry before the flush", lambda: hex(m.translate(0x1000)), "0x3000")
m.flush()
check("new entry after the flush", lambda: hex(m.translate(0x1000, write=True)), "0x8000")`);

P(188, R`class Bus:
    """n caches, one block, protocol MESI. self.state: list of "M", "E", "S", "I"."""

    def __init__(self, n):
        self.state = ["I"] * n
        self.writebacks = 0       # an M block was written to memory
        self.invalidates = 0      # copies in other caches that became I

    def read(self, i):
        """Cache i reads. Hit in M, E, S: nothing changes.
        Miss: if nobody has the block: E. Otherwise all owners and i go to S,
        and an M is written back first."""

    def write(self, i):
        """Cache i writes: i goes to M, all others to I.
        If another one is in M, it is written back first."""

    def evict(self, i):
        """Cache i throws the block out. An M is written back."""`, R`def play(n, text):
    """text: "R0 W1 E0" = cache 0 reads, cache 1 writes, cache 0 evicts"""
    b = Bus(n)
    for op in text.split():
        {"R": b.read, "W": b.write, "E": b.evict}[op[0]](int(op[1]))
    return "".join(b.state), b.writebacks, b.invalidates

check("alone: E", lambda: play(3, "R0"), ("EII", 0, 0))
check("two readers: S", lambda: play(3, "R0 R1"), ("SSI", 0, 0))
check("silent change from E to M", lambda: play(3, "R0 W0"), ("MII", 0, 0))
check("write in S", lambda: play(3, "R0 R1 R2 W1"), ("IMI", 0, 2))
check("read what another one changed", lambda: play(3, "W0 R1"), ("SSI", 1, 0))
check("write what another one changed", lambda: play(3, "W0 W1"), ("IMI", 1, 1))
check("ping-pong", lambda: play(2, "W0 W1 W0 W1"), ("IM", 3, 3))
check("evict M", lambda: play(2, "W0 E0"), ("II", 1, 0))
check("evict S and E", lambda: play(2, "R0 R1 E0 E1 R0 E0"), ("II", 0, 0))
check("read hits change nothing", lambda: play(2, "W0 R0 R0"), ("MI", 0, 0))
check("after the last sharer left", lambda: play(2, "R0 R1 E1 R1"), ("SS", 0, 0))
rnd = random.Random(1)
bus = Bus(4)
ok = True
for _ in range(3000):
    rnd.choice([bus.read, bus.write, bus.evict])(rnd.randrange(4))
    owners = [s for s in bus.state if s != "I"]
    ok = ok and (("M" not in owners and "E" not in owners) or len(owners) == 1)
check("M and E are always alone", lambda: ok and len(set(bus.state)) >= 1 and bus.writebacks > 100, True)`, 'import random');
}
