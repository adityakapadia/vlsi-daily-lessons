// Shared by all lesson files. Load before every tasks-0N.js and chapters-0N.js.
const CH = {};
const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const NPTEL = '<a href="https://nptel.ac.in/courses/106105165/">NPTEL: Hardware Modeling using Verilog</a>, IIT Kharagpur';
const HH = 'पुस्तक: Harris और Harris, <i>Digital Design and Computer Architecture</i>, ';
const RES = `$display("RESULT %s checks=%0d errors=%0d", (errors == 0) ? "PASS" : "FAIL", checks, errors);`;
const HEAD = '`timescale 1ns/1ps\n`include "uvm_macros.svh"\n';
// UVM task: the design is package my_pkg, the test class goes into tb_pkg, body runs at the end, in a final block
const uvmTask = (design, cls, body, pre = '', loc = '') => ({design: HEAD + design, sv: 'uvm', tb: `${HEAD}
package chk_pkg;
  int checks = 0, errors = 0;
  function automatic void expect_eq(string what, int got, int want);
    checks++;
    if (got != want) begin
      errors++;
      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);
    end
  endfunction
endpackage

package tb_pkg;
  import uvm_pkg::*;
  import chk_pkg::*;
  import my_pkg::*;
${cls}
endpackage

module automatic tb;
  import uvm_pkg::*;
  import chk_pkg::*;
  import tb_pkg::*;
${loc}  uvm_root top;
  initial begin
    top = uvm_root::get();
${pre}    run_test("test");              // UVM calls $finish after the last phase
  end
  initial begin                     // safety net if the test never ends
    #1ms;
    errors++;
    $display("ERROR the test did not end");
    $finish;
  end
  final begin                       // runs at $finish
${body}
    ${RES}
  end
endmodule`});
const NEW = '  function new(string name, uvm_component parent);\n    super.new(name, parent);\n  endfunction\n';
const UC = (name, base, body) => `class ${name} extends ${base};\n  \`uvm_component_utils(${name})\n${NEW}${body}endclass\n`;
const ind = s => s.split('\n').map(l => l && '  ' + l).join('\n');
const UP = body => `package my_pkg;\n  import uvm_pkg::*;\n\n${ind(body)}endpackage`;
// Rounding, and helpers for the English overlay of January (chapters-01.en.js, chapters-02.en.js)
function r1(x) { return Math.round(x * 10) / 10; }
function r2x(x) { return Math.round(x * 100) / 100; }
const EN = (d, pairs) => () => { const x = CH[d].lab.gen(), t = s => [...pairs, ['।', '.']].reduce((a, [f, r]) => a.replaceAll(f, r), s); return {...x, q: t(x.q), why: t(x.why)}; };
const HE = 'Book: Harris and Harris, <i>Digital Design and Computer Architecture</i>, ', WE = 'Book: Weste and Harris, <i>CMOS VLSI Design</i>, ';
// SystemVerilog testbench: head holds module and signals, body ends inside an open initial block
const svTB = (head, body) => `\`timescale 1ns/1ps\n${head}\n  int checks = 0, errors = 0;\n  function void expect_eq(string what, int got, int want);\n    checks++;\n    if (got != want) begin\n      errors++;\n      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);\n    end\n  endfunction\n${body}\n    ${RES}\n    $finish;\n  end\nendmodule`;
// Python task: the checker goes below the solution. Four spaces in front of each line, but not inside a text in triple quotes
const pyIndent = s => { let open = false; return s.split('\n').map(l => { const out = l && !open ? '    ' + l : l; if (l.split('"""').length % 2 === 0) open = !open; return out; }).join('\n'); };
const pyTask = (design, body, top = '') => ({design, sv: 'py', tb: String.raw`# checker: paste this below your code, in the same file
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
${pyIndent(body)}
    print(f"RESULT {'FAIL' if errors else 'PASS'} checks={checks} errors={errors}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())`});
