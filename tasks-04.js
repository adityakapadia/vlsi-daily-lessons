// Simulator tasks for March (Days 47 to 63). Same shape as tasks-03.js. Lesson text is in chapters-04.js.
const TASK4 = {};
{
const TB = (head, body) => `\`timescale 1ns/1ps\n${head}\n  int checks = 0, errors = 0;\n  function void expect_eq(string what, int got, int want);\n    checks++;\n    if (got != want) begin\n      errors++;\n      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);\n    end\n  endfunction\n${body}\n    ${RES}\n    $finish;\n  end\nendmodule`;
const T = (n, design, head, body, sv = true) => { TASK4[n] = {design, tb: TB(head, body), sv}; };

T(47, `module gnt_check (
  input  logic       clk, rst_n,
  input  logic [3:0] gnt,
  output int         fails      // count failures here
);
  initial fails = 0;
  // Rule: at every rising clock edge, outside reset, at most one gnt bit is 1.
  // This one also fires on glitches between the edges. Make it concurrent.
  always @(gnt)
    assert ($onehot0(gnt)) else fails++;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0;
  logic [3:0] gnt = 0, v;
  int fails, want = 0;
  gnt_check dut (.clk(clk), .rst_n(rst_n), .gnt(gnt), .fails(fails));
  always #5 clk = ~clk;`, `  initial begin
    gnt = 4'b0110;                       // bad, but still in reset
    repeat (3) @(negedge clk);
    expect_eq("fails in reset", fails, 0);
    gnt = 0;
    rst_n = 1;
    for (int i = 0; i < 300; i++) begin
      @(negedge clk);
      gnt = 4'b1111;                     // glitch, gone before the edge
      #2;
      v = ($urandom_range(3, 0) == 0) ? 4'($urandom) : 4'(1 << $urandom_range(3, 0));
      gnt = v;
      @(posedge clk);
      if (!$onehot0(v)) want++;
      #1 expect_eq("fails", fails, want);
    end`);

T(48, `module start_check (
  input  logic clk, rst_n, start, busy, wr, full, err,
  output int   fails_a, fails_b
);
  initial begin fails_a = 0; fails_b = 0; end
  // A: after a start, busy is 1 on the NEXT clock.
  a_busy: assert property (@(posedge clk) disable iff (!rst_n)
    start |-> busy) else fails_a++;
  // B: a write while full raises err in the SAME clock.
  a_err: assert property (@(posedge clk) disable iff (!rst_n)
    wr && full && err) else fails_b++;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, start = 0, busy = 0, wr = 0, full = 0, err = 0;
  int fails_a, fails_b, want_a = 0, want_b = 0;
  logic was = 0;
  start_check dut (.*);
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 400; i++) begin
      start = 1'($urandom);
      busy  = was ? ($urandom_range(7, 0) != 0) : 1'($urandom);
      wr    = 1'($urandom);
      full  = 1'($urandom);
      err   = (wr && full) ? ($urandom_range(7, 0) != 0) : 1'($urandom);
      @(posedge clk);
      if (was && !busy) want_a++;
      if (wr && full && !err) want_b++;
      was = start;
      @(negedge clk);
      expect_eq("fails_a", fails_a, want_a);
      expect_eq("fails_b", fails_b, want_b);
    end`);

T(49, `module hs_check (
  input  logic clk, rst_n, req, ack, go, en,
  output int   fails_a, fails_b
);
  initial begin fails_a = 0; fails_b = 0; end
  // A: when req rises, ack comes 1 to 3 clocks later.
  a_ack: assert property (@(posedge clk) disable iff (!rst_n)
    $rose(req) |-> ##3 ack) else fails_a++;
  // B: after go, en is 1 for the next 4 clocks.
  a_en: assert property (@(posedge clk) disable iff (!rst_n)
    go |=> en) else fails_b++;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, req = 0, ack = 0, go = 0, en = 0;
  int fails_a, fails_b, want_a = 0, want_b = 0, d, n;
  hs_check dut (.*);
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 120; i++) begin
      d = $urandom_range(5, 0);            // ack comes d clocks after req, 0 = same clock
      n = $urandom_range(5, 2);            // en stays 1 for n clocks
      for (int k = 0; k < 8; k++) begin
        req = 1'(k < 6);
        ack = 1'(k == d);
        go  = 1'(k == 0);
        en  = 1'(k >= 1 && k <= n);
        @(negedge clk);
      end
      if (d < 1 || d > 3) want_a++;
      if (n < 4) want_b++;
      expect_eq("fails_a", fails_a, want_a);
      expect_eq("fails_b", fails_b, want_b);
    end`);

T(50, `module stream_check (
  input  logic       clk, rst_n, valid, ready,
  input  logic [7:0] data,
  input  logic [3:0] cnt,
  input  logic       step,
  output int         fails_a, fails_b
);
  initial begin fails_a = 0; fails_b = 0; end
  // A: valid = 1 and ready = 0: on the next clock valid is still 1
  //    and data has not changed.
  // B: after a clock with step = 1, cnt is one more than before (mod 16);
  //    after a clock with step = 0, cnt has not changed.
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, valid = 0, ready = 0, step = 0;
  logic [7:0] data = 0;
  logic [3:0] cnt = 0;
  int fails_a, fails_b, want_a = 0, want_b = 0;
  logic pv, pr, ps, bad, first = 1;
  logic [7:0] pd;
  logic [3:0] pc;
  stream_check dut (.*);
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 600; i++) begin
      pv = valid; pr = ready; pd = data; ps = step; pc = cnt;
      bad = ($urandom_range(9, 0) == 0);
      if (!(pv && !pr) || bad) begin
        valid = 1'($urandom);
        data  = 8'($urandom_range(3, 0));
      end
      ready = 1'($urandom);
      cnt   = ($urandom_range(9, 0) == 0) ? 4'($urandom) : pc + 4'(ps);
      step  = 1'($urandom);
      if (!first && pv && !pr && !(valid && data == pd)) want_a++;
      if (!first && cnt != pc + 4'(ps)) want_b++;
      first = 0;
      @(negedge clk);
      expect_eq("fails_a", fails_a, want_a);
      expect_eq("fails_b", fails_b, want_b);
    end`);

T(51, `module fifo_sva (
  input logic       clk, rst_n, wr, rd, full, empty,
  input logic [2:0] cnt
);
  int fails = 0;
  // Write the checks. On a failure do fails++.
  // 1. cnt is never above 4
  // 2. full is 1 exactly when cnt is 4, empty exactly when cnt is 0
  // 3. a write while full without a read leaves cnt unchanged
  // 4. a read while empty without a write leaves cnt unchanged
endmodule

// Attach the checker to every fifo, with instance name sva.
// The ports have the same names as the signals inside fifo.`, `module fifo #(int BUG = 0) (
  input logic clk, rst_n, wr, rd,
  output logic full, empty
);
  logic [2:0] cnt;
  logic do_wr, do_rd;
  assign full  = (BUG == 1) ? 1'b0 : cnt == 4;
  assign empty = cnt == 0;
  assign do_wr = wr && (BUG == 2 || cnt != 4);
  assign do_rd = rd && (BUG == 3 || cnt != 0);
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) cnt <= 0;
    else cnt <= cnt + 3'(do_wr) - 3'(do_rd);
endmodule

module tb;
  logic clk = 0, rst_n = 0, wr = 0, rd = 0;
  logic [3:0] full, empty;
  fifo #(0) good (.clk(clk), .rst_n(rst_n), .wr(wr), .rd(rd), .full(full[0]), .empty(empty[0]));
  fifo #(1) bug1 (.clk(clk), .rst_n(rst_n), .wr(wr), .rd(rd), .full(full[1]), .empty(empty[1]));
  fifo #(2) bug2 (.clk(clk), .rst_n(rst_n), .wr(wr), .rd(rd), .full(full[2]), .empty(empty[2]));
  fifo #(3) bug3 (.clk(clk), .rst_n(rst_n), .wr(wr), .rd(rd), .full(full[3]), .empty(empty[3]));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 400; i++) begin
      wr = ($urandom_range(3, 0) != 0) ^ (i / 50 % 2 == 1);
      rd = ($urandom_range(3, 0) == 0) ^ (i / 50 % 2 == 1);
      @(negedge clk);
    end
    expect_eq("correct fifo: failures", good.sva.fails, 0);
    expect_eq("full never rises: found", int'(bug1.sva.fails > 0), 1);
    expect_eq("overflow: found", int'(bug2.sva.fails > 0), 1);
    expect_eq("underflow: found", int'(bug3.sva.fails > 0), 1);`);

const COV = (ports, todo) => `module cov (
  input logic       clk, valid,
${ports}
);
${todo}

  // cg c = new;                       // 2. create it
  // at a rising clock edge with valid = 1, call c.sample(...)   // 3.

  function real pct();                 // used by the testbench
    return 0.0;                        // 4. return c.get_inst_coverage();
  endfunction
endmodule`;

T(52, COV(`  input logic [1:0] op,       // 0 NOP, 1 READ, 2 WRITE
  input logic       err`, `  // 1. a covergroup with two coverpoints:
  //    op with bins for 0, 1 and 2, and err with bins for 0 and 1
  //    (option.per_instance = 1, "with function sample")`), `module tb;
  logic clk = 0, valid = 0, err = 0;
  logic [1:0] op = 0;
  cov dut (.*);
  always #5 clk = ~clk;
  task send(logic v, logic [1:0] o, logic e, int want);
    valid = v; op = o; err = e;
    @(negedge clk);
    expect_eq("coverage in percent", int'(dut.pct()), want);
  endtask`, `  initial begin
    @(negedge clk);
    send(0, 0, 0, 0);       // valid is 0: must not count
    send(1, 0, 0, 42);      // op 1 of 3, err 1 of 2
    send(1, 0, 0, 42);      // the same again adds nothing
    send(1, 1, 0, 58);
    send(0, 2, 1, 58);
    send(1, 1, 1, 83);
    send(1, 2, 0, 100);`);

T(53, COV(`  input logic [7:0] len`, `  // 1. a covergroup with one coverpoint on len and these 5 bins:
  //    zero {0}, one {1}, mid {2 to 254}, max {255},
  //    jump: a max directly followed by a zero (a transition)`), `module tb;
  logic clk = 0, valid = 0;
  logic [7:0] len = 0;
  cov dut (.*);
  always #5 clk = ~clk;
  task send(logic [7:0] l, int want);
    valid = 1; len = l;
    @(negedge clk);
    expect_eq("coverage in percent", int'(dut.pct()), want);
  endtask`, `  initial begin
    @(negedge clk);
    send(100, 20);
    send(7, 20);
    send(254, 20);
    send(0, 40);
    send(255, 60);
    send(1, 80);
    send(0, 80);           // 255, 1, 0 is no direct jump
    send(255, 80);
    send(0, 100);`);

T(54, COV(`  input logic       wr,      // 1 = write, 0 = read
  input logic [1:0] state    // 0 empty, 1 middle, 2 full`, `  // 1. coverpoints for wr (2 bins) and state (3 bins), and their cross.
  //    Set option.weight = 0 on both coverpoints, so that only
  //    the 6 bins of the cross count.`), `module tb;
  logic clk = 0, valid = 0, wr = 0;
  logic [1:0] state = 0;
  cov dut (.*);
  always #5 clk = ~clk;
  task send(logic w, logic [1:0] s, int want);
    valid = 1; wr = w; state = s;
    @(negedge clk);
    expect_eq("coverage in percent", int'(dut.pct()), want);
  endtask`, `  initial begin
    @(negedge clk);
    send(1, 0, 17);
    send(0, 1, 33);
    send(1, 2, 50);        // every single value seen, but only half the pairs
    send(1, 2, 50);
    send(0, 0, 67);
    send(1, 1, 83);
    send(0, 2, 100);`);

T(55, `package tests_pkg;
  localparam int N = 8;        // up to 8 test vectors
  // {en, mode, a, b}
  function automatic logic [17:0] vec(int i);
    case (i)
      0: return {1'b1, 1'b0, 8'd10, 8'd20};
      1: return {1'b1, 1'b1, 8'd10, 8'd20};
      default: return '0;
    endcase
  endfunction
endpackage`, `module alu (
  input  logic en, mode,
  input  logic [7:0] a, b,
  output logic [7:0] y,
  output int line                    // which branch ran
);
  always_comb begin
    y = 0;
    line = 0;
    if (en) begin
      if (!mode) begin
        if (a == 8'hFF && b == 8'hFF) begin y = 8'hAA; line = 1; end
        else if (a + 9'(b) > 255)     begin y = 8'hFF; line = 2; end
        else                          begin y = a + b; line = 3; end
      end else begin
        if (b > a)       begin y = b - a; line = 4; end
        else if (b == a) begin y = 8'h01; line = 5; end
        else             begin y = a - b; line = 6; end
      end
    end
  end
endmodule

module tb;
  import tests_pkg::*;
  logic en, mode;
  logic [7:0] a, b, y;
  int line;
  bit hit[7];
  alu dut (.*);`, `  initial begin
    for (int i = 0; i < N; i++) begin
      {en, mode, a, b} = vec(i);
      #1 hit[line] = 1;
    end
    expect_eq("no more than 8 vectors", int'(N <= 8), 1);
    foreach (hit[k]) expect_eq($sformatf("branch %0d reached", k), int'(hit[k]), 1);`);

T(56, `package txn_pkg;
  class txn;
    rand bit       wr, rd;
    rand bit [7:0] len;
    rand bit       err;
    // Legal: wr and rd may both be 1. len is 1 to 64. err may come with a write.
    constraint c_kind { wr != rd; }
    constraint c_len  { len inside {[1:32]}; }
    constraint c_err  { wr == 1 -> err == 0; }
  endclass
endpackage`, `module tb;
  import txn_pkg::*;
  txn t;
  int both = 0, idle = 0, longs = 0, max = 0, wr_err = 0, bad = 0;`, `  initial begin
    t = new;
    repeat (3000) begin
      expect_eq("randomize", t.randomize(), 1);
      if (t.wr && t.rd) both++;
      if (!t.wr && !t.rd) idle++;
      if (t.len > 32) longs++;
      if (t.len == 64) max++;
      if (t.wr && t.err) wr_err++;
      if (t.len < 1 || t.len > 64) bad++;
    end
    expect_eq("hole: wr and rd together", int'(both > 0), 1);
    expect_eq("hole: len above 32", int'(longs > 0), 1);
    expect_eq("hole: len = 64 at least 100 times", int'(max >= 100), 1);
    expect_eq("hole: write with err", int'(wr_err > 0), 1);
    expect_eq("illegal len", bad, 0);`);

T(59, `package gen_pkg;
  class gen;
    // Item number i (0, 1, 2 ...) of a test for an 8-bit adder: {a, b}
    // First the 4 directed corners, in this order:
    //   0+0, 255+255, 255+1, 128+128
    // From item 4 on: random, but in about half the items a or b is 0 or 255.
    function bit [15:0] item(int i);
      return 16'($urandom);
    endfunction
  endclass
endpackage`, `module tb;
  import gen_pkg::*;
  gen g;
  bit [15:0] x, corner[4] = '{16'h0000, 16'hFFFF, 16'hFF01, 16'h8080};
  bit [7:0] a, b;
  bit seen[256];
  int edgy = 0, distinct = 0;
  localparam int N = 2000;`, `  initial begin
    g = new;
    for (int i = 0; i < 4; i++) expect_eq("directed corner", int'(g.item(i)), int'(corner[i]));
    for (int i = 4; i < N + 4; i++) begin
      {a, b} = g.item(i);
      if (a inside {0, 255} || b inside {0, 255}) edgy++;
      if (!seen[a]) begin seen[a] = 1; distinct++; end
    end
    $display("edge items: %0d of %0d, different values of a: %0d", edgy, N, distinct);
    expect_eq("edge items between 40 and 65 percent", int'(edgy > N * 40 / 100 && edgy < N * 65 / 100), 1);
    expect_eq("a still random", int'(distinct > 200), 1);`);

T(61, `// This FIFO has TWO bugs. Find each one from its first symptom.
module fifo (
  input  logic       clk, rst_n, wr, rd,
  input  logic [7:0] din,
  output logic [7:0] dout,
  output logic       full, empty
);
  logic [7:0] mem [0:3];
  logic [2:0] wp, rp;

  assign empty = (wp == rp);
  assign full  = (wp[1:0] == rp[1:0]) && (wp[2] != rp[2]);
  assign dout  = mem[rp[1:0]];

  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) begin
      wp <= '0;
      rp <= '0;
    end else begin
      if (wr && !full) begin
        mem[wp[1:0]] <= din;
        wp <= wp + 3'd1;
      end
      if (rd) rp <= rp + 3'd1;
      if (wr && rd && full) wp <= wp + 3'd1;
    end
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, wr = 0, rd = 0, full, empty;
  logic [7:0] din = 0, dout;
  logic [7:0] q[$];
  bit w, r;
  fifo dut (.*);
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 1000; i++) begin
      wr  = ($urandom_range(3, 0) != 0) ^ (i / 40 % 2 == 1);
      rd  = ($urandom_range(3, 0) == 0) ^ (i / 40 % 2 == 1);
      din = 8'($urandom);
      #1;
      expect_eq("full", int'(full), int'(q.size() == 4));
      expect_eq("empty", int'(empty), int'(q.size() == 0));
      if (q.size() > 0) expect_eq("dout", int'(dout), int'(q[0]));
      w = wr && q.size() < 4;
      r = rd && q.size() > 0;
      @(negedge clk);
      if (r) void'(q.pop_front());
      if (w) q.push_back(din);
    end`);

T(63, `package close_pkg;
  class closer;
    // hit[k] is 1 when bin k is covered already.
    // Return a random bin that is still open, or -1 when all are covered.
    function int next(bit hit[16]);
      return $urandom_range(15, 0);
    endfunction
  endclass
endpackage`, `module tb;
  import close_pkg::*;
  closer c;
  bit hit[16];
  int k, first[$];
  bit differ = 0;`, `  initial begin
    c = new;
    for (int r = 0; r < 20; r++) begin
      foreach (hit[i]) hit[i] = 0;
      for (int n = 0; n < 16; n++) begin
        k = c.next(hit);
        expect_eq("bin in range", int'(k >= 0 && k < 16), 1);
        if (k >= 0 && k < 16) begin
          expect_eq("bin was still open", int'(hit[k]), 0);
          hit[k] = 1;
        end
        if (n == 0) first.push_back(k);
      end
      expect_eq("all covered gives -1", c.next(hit), -1);
    end
    foreach (first[i]) if (first[i] != first[0]) differ = 1;
    expect_eq("the choice is random", int'(differ), 1);`);
}
