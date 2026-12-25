// Tasks for October (Days 189 to 213): project 3, an asynchronous FIFO, and the basics of AXI. Needs chapters-lib.js for pyTask. Used by chapters-17.js.
const TASK17 = {};
{
const V = (n, design, head, body, sv = false) => { TASK17[n] = {design, tb: svTB(head, body), sv}; };
const P = (n, ...x) => { TASK17[n] = pyTask(...x); }, R = String.raw;

V(189, `// 1. Binary to Gray: bit i = b[i] ^ b[i+1], the top bit stays.
module bin2gray #(parameter int W = 4) (
  input  logic [W-1:0] b,
  output logic [W-1:0] g
);
  assign g = b;
endmodule

// 2. Gray to binary: bit i is the XOR of all Gray bits from i to the top.
module gray2bin #(parameter int W = 4) (
  input  logic [W-1:0] g,
  output logic [W-1:0] b
);
  assign b = g;
endmodule`, `module tb;
  logic [3:0] b4 = 0, g4, x4 = 0, y4;
  logic [6:0] b7 = 0, g7, y7;
  bin2gray #(4) d1 (.b(b4), .g(g4));
  gray2bin #(4) d2 (.g(x4), .b(y4));
  bin2gray #(7) d3 (.b(b7), .g(g7));
  gray2bin #(7) d4 (.g(g7), .b(y7));
  // number of ones, without $countones for older simulators
  function int ones(int v);
    ones = 0;
    for (int i = 0; i < 32; i++) if (v[i]) ones++;
  endfunction`, `  initial begin
    int last;
    b4 = 7;  #1 expect_eq("Gray of 7", int'(g4), 4);
    b4 = 8;  #1 expect_eq("Gray of 8", int'(g4), 12);
    b4 = 15; #1 expect_eq("Gray of 15", int'(g4), 8);
    x4 = 4'b1100; #1 expect_eq("binary of 1100", int'(y4), 8);
    x4 = 4'b1111; #1 expect_eq("binary of 1111", int'(y4), 10);
    b7 = 127; #1 last = int'(g7);
    for (int i = 0; i < 128; i++) begin
      b7 = 7'(i);
      #1 expect_eq("one bit changes, also from the last to the first", ones(int'(g7) ^ last), 1);
      expect_eq("there and back again", int'(y7), i);
      last = int'(g7);
    end`);

V(190, `// Pointer with one bit more than the address. bin addresses the memory, gray crosses the clocks.
// Both are flip-flop outputs and belong to the same count. inc = 1: next one.
module gray_ptr #(parameter int AW = 3) (
  input  logic        clk, rst_n, inc,
  output logic [AW:0] bin, gray
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, inc = 0;
  logic [3:0] bin, gray, held;
  gray_ptr #(3) dut (.*);
  always #5 clk = ~clk;`, `  initial begin
    int n;
    n = 0;
    #1 rst_n = 1;
    #1 rst_n = 0;
    #1 expect_eq("reset without a clock edge", int'({bin, gray}), 0);
    @(negedge clk) rst_n = 1;
    repeat (40) begin
      inc = 1'($urandom);
      // gray must be a register: nothing may move when inc changes between the edges
      held = gray;
      #1 expect_eq("gray does not follow inc directly", int'(gray), int'(held));
      @(negedge clk);
      if (inc) n = (n + 1) % 16;
      expect_eq("bin", int'(bin), n);
      expect_eq("gray belongs to bin", int'(gray), n ^ (n >> 1));
    end
    inc = 1;
    repeat (20) begin
      @(negedge clk) n = (n + 1) % 16;
      expect_eq("wraps from 15 to 0", int'(bin), n);
    end
    rst_n = 0;
    #1 expect_eq("reset in the middle", int'({bin, gray}), 0);`);

V(191, `// Synchronizer for a Gray pointer: W bits, STAGES flip-flops one after the other, reset to 0.
// Nothing but flip-flops. No logic between them.
module sync_ptr #(parameter int W = 4, STAGES = 2) (
  input  logic         clk, rst_n,
  input  logic [W-1:0] d,
  output logic [W-1:0] q
);
  assign q = d;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0;
  logic [3:0] d = 0, q2, q3;
  logic [3:0] h [0:3];
  sync_ptr #(4, 2) s2 (.clk, .rst_n, .d, .q(q2));
  sync_ptr #(4, 3) s3 (.clk, .rst_n, .d, .q(q3));
  always #5 clk = ~clk;`, `  initial begin
    d = 4'hF;
    #42 expect_eq("reset", int'({q2, q3}), 0);
    @(negedge clk) rst_n = 1; d = 0;
    for (int i = 0; i < 4; i++) h[i] = 0;
    repeat (4) @(negedge clk);
    for (int i = 0; i < 60; i++) begin
      d = 4'($urandom);
      #1 expect_eq("no path around the flops", int'(q2), int'(h[1]));
      @(negedge clk);
      h[3] = h[2]; h[2] = h[1]; h[1] = h[0]; h[0] = d;
      expect_eq("2 stages", int'(q2), int'(h[1]));
      expect_eq("3 stages", int'(q3), int'(h[2]));
    end`);

V(192, `// Write side: pointer and full flag. Depth 2**AW.
// rgray_s: read pointer in Gray code, already synchronized to wclk.
// wfull is a flip-flop and calculated from the NEXT pointer. A write while full is ignored.
module wptr_full #(parameter int AW = 3) (
  input  logic          wclk, wrst_n, winc,
  input  logic [AW:0]   rgray_s,
  output logic [AW-1:0] waddr,
  output logic [AW:0]   wgray,
  output logic          wfull
);
  // your code

endmodule`, `module tb;
  logic wclk = 0, wrst_n = 0, winc = 0, wfull;
  logic [3:0] rgray_s = 0, wgray;
  logic [2:0] waddr;
  int w = 0, r = 0, f = 0, seen = 0;
  wptr_full #(3) dut (.*);
  always #5 wclk = ~wclk;
  // one clock: write request, then compare with the model
  task clock(input logic inc, input int rnew, input string what);
    winc = inc; r = rnew; rgray_s = 4'((r % 16) ^ ((r % 16) >> 1));
    @(negedge wclk);
    if (inc && f == 0) w = w + 1;
    f = int'(w - r == 8);
    seen += f;
    expect_eq({what, ": wfull"}, int'(wfull), f);
    expect_eq({what, ": waddr"}, int'(waddr), w % 8);
    expect_eq({what, ": wgray"}, int'(wgray), (w % 16) ^ ((w % 16) >> 1));
  endtask`, `  initial begin
    @(negedge wclk) wrst_n = 1;
    expect_eq("not full after reset", int'(wfull), 0);
    repeat (8) clock(1, 0, "filling");
    repeat (3) clock(1, 0, "write while full");
    clock(0, 1, "one was read");
    clock(1, 1, "full again");
    clock(1, 4, "three more were read");
    repeat (4) clock(1, 4, "second round");
    for (int i = 0; i < 400; i++)
      clock(1'($urandom_range(0, 3) != 0), (r < w && $urandom_range(0, 7) == 0) ? r + $urandom_range(1, w - r) : r, "random");
    expect_eq("the random part reached full", int'(seen > 20), 1);`);

V(193, `// Read side: pointer and empty flag. Depth 2**AW.
// wgray_s: write pointer in Gray code, already synchronized to rclk.
// rempty is a flip-flop and calculated from the NEXT pointer. A read while empty is ignored.
module rptr_empty #(parameter int AW = 3) (
  input  logic          rclk, rrst_n, rinc,
  input  logic [AW:0]   wgray_s,
  output logic [AW-1:0] raddr,
  output logic [AW:0]   rgray,
  output logic          rempty
);
  // your code

endmodule`, `module tb;
  logic rclk = 0, rrst_n = 0, rinc = 0, rempty;
  logic [3:0] wgray_s = 0, rgray;
  logic [2:0] raddr;
  int w = 0, r = 0, e = 1, seen = 0;
  rptr_empty #(3) dut (.*);
  always #5 rclk = ~rclk;
  task clock(input logic inc, input int wnew, input string what);
    rinc = inc; w = wnew; wgray_s = 4'((w % 16) ^ ((w % 16) >> 1));
    @(negedge rclk);
    if (inc && e == 0) r = r + 1;
    e = int'(w == r);
    seen += e;
    expect_eq({what, ": rempty"}, int'(rempty), e);
    expect_eq({what, ": raddr"}, int'(raddr), r % 8);
    expect_eq({what, ": rgray"}, int'(rgray), (r % 16) ^ ((r % 16) >> 1));
  endtask`, `  initial begin
    #1 rrst_n = 1;
    #1 rrst_n = 0;
    #1 expect_eq("empty already in reset", int'(rempty), 1);
    @(negedge rclk) rrst_n = 1;
    repeat (3) clock(1, 0, "read while empty");
    clock(1, 1, "the first word arrives");
    clock(1, 1, "and is read");
    clock(0, 9, "eight words: full is not empty");
    repeat (8) clock(1, 9, "reading them");
    clock(1, 9, "empty again");
    for (int i = 0; i < 400; i++)
      clock(1'($urandom_range(0, 3) != 0), (w - r < 8 && $urandom_range(0, 7) == 0) ? w + $urandom_range(1, 8 - (w - r)) : w, "random");
    expect_eq("the random part reached empty", int'(seen > 20), 1);`);

V(194, `// Asynchronous FIFO, depth 2**AW. Put your modules of this week together:
// memory, write side, read side and two synchronizers.
// rdata shows the oldest word as soon as rempty = 0. rinc = 1: this word was taken.
module async_fifo #(parameter int DW = 8, AW = 3) (
  input  logic          wclk, wrst_n, winc,
  input  logic [DW-1:0] wdata,
  output logic          wfull,
  input  logic          rclk, rrst_n, rinc,
  output logic [DW-1:0] rdata,
  output logic          rempty
);
  // your code

endmodule`, `module tb;
  logic wclk = 0, rclk = 0, wrst_n = 0, rrst_n = 0, winc = 0, rinc = 0, wfull, rempty;
  logic [7:0] wdata = 0, rdata;
  logic [7:0] m [0:4095];
  int w = 0, r = 0, peak = 0, pw = 50, pr = 50;       // pw, pr: percent of clocks with a request
  realtime hw = 5, hr = 5;                            // half periods
  bit on = 0;
  async_fifo dut (.*);
  always #(hw) wclk = ~wclk;
  always #(hr) rclk = ~rclk;
  always @(posedge wclk) if (wrst_n && winc && !wfull) begin m[w] = wdata; w++; if (w - r > peak) peak = w - r; end
  always @(negedge wclk) begin winc = on && $urandom_range(0, 99) < pw; wdata = 8'($urandom); end
  always @(posedge rclk) if (rrst_n && rinc && !rempty) begin
    if (r >= w) expect_eq("read something that was never written", 1, 0);
    else expect_eq("data in the right order", int'(rdata), int'(m[r]));
    r++;
  end
  always @(negedge rclk) rinc = $urandom_range(0, 99) < pr;
  task phase(input string what, input realtime a, input realtime b, input int x, input int y, input int want);
    @(negedge wclk) hw = a; hr = b; pw = x; pr = y; peak = 0; on = 1;
    repeat (400) @(negedge wclk);
    on = 0;
    pr = 100;
    #(200 * b);
    expect_eq({what, ": nothing lost"}, r, w);
    expect_eq({what, ": empty at the end"}, int'(rempty), 1);
    if (want > 0) expect_eq({what, ": all 8 places are used"}, peak, want);
    else          expect_eq({what, ": never more than 8"}, int'(peak <= 8), 1);
  endtask`, `  initial begin
    #23 expect_eq("empty and not full in reset", int'({rempty, wfull}), 2);
    wrst_n = 1; rrst_n = 1;
    phase("write fast, read slowly", 2.5, 8.3, 100, 100, 8);
    phase("write slowly, read fast", 9.1, 2.3, 100, 100, 0);
    phase("nearly the same clock", 5.0, 5.1, 80, 60, 8);
    phase("with pauses", 3.7, 4.9, 40, 40, 0);
    expect_eq("enough traffic", int'(w > 500), 1);`);

V(196, `// Rules for the write side of an asynchronous FIFO. Each counter counts the failures of its rule.
// Replace the 1 in each property.
module fifo_check (
  input logic       wclk, wrst_n, winc, wfull,
  input logic [7:0] wdata,
  input logic [3:0] wgray,
  output int        f1, f2, f3, f4, f5
);
  initial begin f1 = 0; f2 = 0; f3 = 0; f4 = 0; f5 = 0; end
  default clocking cb @(posedge wclk); endclocking
  default disable iff (!wrst_n);
  // 1. From clock to clock at most one bit of wgray changes.
  a1: assert property (1) else f1++;
  // 2. A write while full does not move the pointer.
  a2: assert property (1) else f2++;
  // 3. Each accepted write moves the pointer.
  a3: assert property (1) else f3++;
  // 4. wfull can only rise if there was a write request in the clock before.
  a4: assert property (1) else f4++;
  // 5. If a refused write is tried again in the next clock, wdata is still the same.
  a5: assert property (1) else f5++;
endmodule`, `module tb;
  logic wclk = 0, wrst_n = 0, winc = 0, wfull = 0;
  logic [7:0] wdata = 0;
  logic [3:0] wgray = 0;
  int f1, f2, f3, f4, f5, o1 = 0, o2 = 0, o3 = 0, o4 = 0, o5 = 0;
  fifo_check dut (.*);
  always #5 wclk = ~wclk;
  // one clock: winc, wfull, wgray, wdata
  task d(logic i, logic f, logic [3:0] g, logic [7:0] x = 8'h55);
    winc = i; wfull = f; wgray = g; wdata = x;
    @(negedge wclk);
  endtask
  task look(string what, int want);
    int m;
    wrst_n = 0; d(0, 0, 0); wrst_n = 1;
    m = int'(f1 > o1) | (int'(f2 > o2) << 1) | (int'(f3 > o3) << 2) | (int'(f4 > o4) << 3) | (int'(f5 > o5) << 4);
    expect_eq(what, m, want);
    o1 = f1; o2 = f2; o3 = f3; o4 = f4; o5 = f5;
  endtask`, `  initial begin
    d(0, 0, 0);
    wrst_n = 1;
    d(1,0,4'b0000); d(1,0,4'b0001); d(0,0,4'b0011); d(0,0,4'b0011); d(1,0,4'b0011); d(0,0,4'b0010);      look("normal writes", 0);
    d(1,0,4'b0000); d(1,1,4'b0001); d(1,1,4'b0001); d(0,1,4'b0001); d(0,0,4'b0001);                      look("full and back", 0);
    d(1,0,4'b0000); d(1,1,4'b0001); d(1,0,4'b0001); d(0,1,4'b0011);                                      look("full, free, full again", 0);
    d(1,0,4'b0000); d(1,0,4'b0001,8'h66); d(0,0,4'b0011,8'h77);                                          look("new data after an accepted write", 0);
    d(1,0,4'b0000); d(1,1,4'b0001); d(0,1,4'b0001); d(1,1,4'b0001,8'h66); d(0,1,4'b0001);                look("a new write later may have new data", 0);
    d(1,0,4'b0000); d(0,0,4'b0011);                                                                      look("two bits at once", 1);
    d(1,0,4'b0000); d(1,1,4'b0001); d(0,1,4'b0011);                                                      look("pointer moves while full", 2);
    d(1,0,4'b0000); d(0,0,4'b0000);                                                                      look("write is lost", 4);
    d(0,0,4'b0000); d(0,1,4'b0000);                                                                      look("full out of nothing", 8);
    d(1,0,4'b0000); d(1,1,4'b0001); d(1,1,4'b0001,8'h66); d(0,1,4'b0001);                                look("data change while the write waits", 16);`, true);

P(197, R`def depth_burst(words, fw, fr, every=1):
    """words are written without a pause at fw MHz. A read happens in every
    <every>-th read clock at fr MHz. Smallest depth, without synchronizers:
    words minus what is read during the burst (whole words only), at least 1."""
    return 1


def worst_burst(writes, window):
    """At most <writes> writes in each window of <window> clocks. Two windows can
    meet: the longest burst without a pause. (writes == window: None, it never ends)"""
    return writes


def power_of_two(n):
    """Smallest power of two that is at least n, for Gray pointers."""
    return n


def peak(write_times, read_times):
    """Lists of times, both sorted. A write puts one word in, a read takes one out
    if there is one. At equal times the write comes first. Highest level."""
    return 0`, R`from fractions import Fraction
check("120 words, 100 to 50 MHz", lambda: depth_burst(120, 100, 50), 60)
check("whole words only", lambda: depth_burst(100, 100, 33), 67)
check("a read in every second clock", lambda: depth_burst(120, 100, 100, 2), 60)
check("reader is faster", lambda: depth_burst(120, 50, 100), 1)
check("no rounding trouble", lambda: depth_burst(3, 30, 10), 2)
check("80 writes in 100 clocks", lambda: worst_burst(80, 100), 160)
check("never a pause", lambda: worst_burst(100, 100), None)
check("60 becomes 64", lambda: power_of_two(60), 64)
check("64 stays 64", lambda: power_of_two(64), 64)
check("1 stays 1", lambda: power_of_two(1), 1)
check("peak", lambda: peak([0, 1, 2, 3], [2, 4, 6, 8]), 3)
check("read of the empty FIFO is nothing", lambda: peak([5, 6], [0, 1, 2]), 2)
check("equal times: the write comes first", lambda: peak([1, 2], [1, 2]), 1)
check("no writes", lambda: peak([], [1, 2]), 0)
w = [Fraction(i, 100) for i in range(120)]
r = [Fraction(i, 50) for i in range(1, 200)]
check("the formula and the simulation agree", lambda: abs(peak(w, r) - depth_burst(120, 100, 50)) <= 1, True)`);

/* The FIFO with a synchronizer that behaves like a real one, and with six bugs to choose from */
const BUGFIFO = `// For simulation only. A bit that changes less than 1 ns before the clock edge
// arrives by chance now or one clock later. A normal simulation never shows this.
module sync_real #(parameter int W = 4) (
  input  logic         clk, rst_n,
  input  logic [W-1:0] d,
  output logic [W-1:0] q
);
  logic [W-1:0] old = 0, s;
  always @(d) old <= #1.0 d;
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) begin s <= 0; q <= 0; end
    else begin
      for (int i = 0; i < W; i++) s[i] <= ($urandom_range(0, 1) == 1) ? d[i] : old[i];
      q <= s;
    end
endmodule

// Depth 8. BUG = 0 is the good one.
module async_fifo #(parameter int BUG = 0) (
  input  logic       wclk, rclk, rst_n, winc, rinc,
  input  logic [7:0] wdata,
  output logic [7:0] rdata,
  output logic       wfull, rempty,
  output logic [3:0] rlevel       // words that the read side can see
);
  logic [7:0] mem [0:7];
  logic [3:0] wbin = 0, rbin = 0, wptr = 0, rptr = 0, wq, rq, wn, rn, wpn, rpn, wqb;
  logic [2:0] wa;
  logic full_c, empty_c;
  assign wn  = wbin + 4'(winc && (!wfull || BUG == 2));
  assign rn  = rbin + 4'(rinc && (!rempty || BUG == 4));
  assign wpn = (BUG == 3) ? wn : wn ^ (wn >> 1);
  assign rpn = (BUG == 3) ? rn : rn ^ (rn >> 1);
  assign wa  = (BUG == 5 && wbin[2:0] == 7) ? 3'd6 : wbin[2:0];
  assign full_c  = (BUG == 1 || BUG == 3) ? wpn == {~rq[3], rq[2:0]} : wpn == {~rq[3:2], rq[1:0]};
  assign empty_c = rpn == wq;
  assign wqb     = (BUG == 3) ? wq : {wq[3], ^wq[3:2], ^wq[3:1], ^wq[3:0]};
  assign rlevel  = wqb - rbin;
  always_ff @(posedge wclk) if (winc && (!wfull || BUG == 2)) mem[wa] <= wdata;
  assign rdata = mem[rbin[2:0]];
  always_ff @(posedge wclk or negedge rst_n)
    if (!rst_n) begin
      wfull <= 0;
      if (BUG != 6) begin wbin <= 0; wptr <= 0; end
    end else begin wbin <= wn; wptr <= wpn; wfull <= full_c; end
  always_ff @(posedge rclk or negedge rst_n)
    if (!rst_n) begin rbin <= 0; rptr <= 0; rempty <= 1; end
    else        begin rbin <= rn; rptr <= rpn; rempty <= empty_c; end
  sync_real s1 (.clk(wclk), .rst_n, .d(rptr), .q(rq));
  sync_real s2 (.clk(rclk), .rst_n, .d(wptr), .q(wq));
endmodule`;
V(198, `\`timescale 1ns/1ps
// Write the test. The testbench builds it seven times: once with the good FIFO
// and once with each of six bugs. errors must stay 0 only with the good one.
//   1 full compares the wrong bits       4 a read while empty moves the pointer
//   2 a write while full is not ignored  5 the last place of the memory is wrong
//   3 binary pointers cross the clocks   6 the reset forgets the write pointer
module fifo_test #(parameter int BUG = 0) (
  output int   errors,
  output logic finished
);
  logic       wclk = 0, rclk = 0, rst_n = 0, winc = 0, rinc = 0, wfull, rempty;
  logic [7:0] wdata = 0, rdata;
  logic [3:0] rlevel;        // words the read side can see: never more than are really inside
  async_fifo #(.BUG(BUG)) dut (.*);

  // 1. Two clocks that do not fit together
  always #5 wclk = ~wclk;
  always #5 rclk = ~rclk;
  // 2. A model of the contents, and the comparison
  // 3. Phases: write until full and further, read until empty and further, mixed
  // 4. A second reset while words are still inside
  initial begin
    errors = 0; finished = 0;
    #20 rst_n = 1;
    #100 finished = 1;
  end
endmodule`, `${BUGFIFO}

module tb;
  int e [0:6];
  logic [6:0] fin;
  genvar b;
  generate for (b = 0; b < 7; b++) begin : g
    fifo_test #(.BUG(b)) t (.errors(e[b]), .finished(fin[b]));
  end endgenerate`, `  initial begin
    for (int i = 0; i < 2000 && fin !== 7'h7F; i++) #1000;
    expect_eq("all tests finished within 2 ms", int'(fin), 127);
    expect_eq("the good FIFO has no errors", e[0], 0);
    expect_eq("bug 1 found: full compares the wrong bits", int'(e[1] > 0), 1);
    expect_eq("bug 2 found: write while full", int'(e[2] > 0), 1);
    expect_eq("bug 3 found: binary pointers", int'(e[3] > 0), 1);
    expect_eq("bug 4 found: read while empty", int'(e[4] > 0), 1);
    expect_eq("bug 5 found: last place", int'(e[5] > 0), 1);
    expect_eq("bug 6 found: reset forgets the write pointer", int'(e[6] > 0), 1);`);

/* AXI */
V(200, `// Register slice (skid buffer) for one valid/ready channel.
//   - m_valid, m_data and s_ready come out of flip-flops: no path from m_ready to s_ready
//   - nothing gets lost, nothing twice, the order stays
//   - one transfer per clock if both sides want
// Idea: one output register, and one spare place for the word that is already on
// its way when the receiver stops.
module reg_slice #(parameter int W = 8) (
  input  logic         clk, rst_n,
  input  logic         s_valid,
  output logic         s_ready,
  input  logic [W-1:0] s_data,
  output logic         m_valid,
  input  logic         m_ready,
  output logic [W-1:0] m_data
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, s_valid = 0, s_ready, m_valid, m_ready = 0;
  logic [7:0] s_data = 0, m_data, md = 0;
  logic mv = 0, taken = 1, r0;
  logic [7:0] m [0:4095];
  int w = 0, r = 0, ps = 100, pm = 100, t0;
  reg_slice dut (.*);
  always #5 clk = ~clk;
  always @(posedge clk) if (rst_n) begin
    if (mv && !taken) begin                     // the last word was refused
      expect_eq("m_valid stays until m_ready", int'(m_valid), 1);
      expect_eq("m_data stays until m_ready", int'(m_data), int'(md));
    end
    if (m_valid && m_ready) begin expect_eq("order", int'(m_data), (r < w) ? int'(m[r]) : -1); r++; end
    if (s_valid && s_ready) begin m[w] = s_data; w++; end
    mv = m_valid; md = m_data; taken = m_ready;
  end
  // The sender also keeps the rule: once valid, always valid until ready
  logic s_took = 0;
  always @(posedge clk) s_took = s_valid && s_ready;
  always @(negedge clk) if (rst_n) begin
    if (!s_valid || s_took) begin s_valid = $urandom_range(0, 99) < ps; s_data = 8'($urandom); end
    m_ready = $urandom_range(0, 99) < pm;
  end`, `  initial begin
    #12 expect_eq("m_valid is 0 in reset", int'(m_valid), 0);
    @(negedge clk) rst_n = 1;
    repeat (10) @(negedge clk);
    t0 = r;
    repeat (100) @(negedge clk);
    expect_eq("100 transfers in 100 clocks", r - t0, 100);
    pm = 0;
    repeat (6) @(negedge clk);
    expect_eq("receiver stopped: s_ready is 0", int'(s_ready), 0);
    expect_eq("two words inside", w - r, 2);
    // s_ready may not react to m_ready within the clock
    #2 r0 = s_ready; m_ready = 1;
    #1 expect_eq("no path from m_ready to s_ready", int'(s_ready), int'(r0));
    m_ready = 0;
    pm = 50; ps = 50;
    repeat (1500) @(negedge clk);
    pm = 20; ps = 90;
    repeat (500) @(negedge clk);
    ps = 0; pm = 100;
    repeat (20) @(negedge clk);
    expect_eq("nothing lost", r, w);
    expect_eq("enough traffic", int'(w > 800), 1);`);

P(201, R`def beats(addr, size, length, burst):
    """Address of each transfer. size: bytes per transfer (1, 2, 4, 8, ...).
    FIXED: always addr.
    INCR:  first addr, then the aligned address plus size, plus 2*size, ...
    WRAP:  like INCR, but at the end of the block of size*length bytes back to its start."""
    return [addr] * length


def legal(addr, size, length, burst):
    """AXI4: INCR 1 to 256 transfers, FIXED 1 to 16, WRAP 2, 4, 8 or 16 and addr aligned to size.
    No burst may cross a border of 4096 bytes."""
    return True


def split(addr, total):
    """Cut a copy of total bytes, beginning at addr, into (address, bytes) parts so that
    none crosses a 4096 border and each is as long as possible."""
    return [(addr, total)]`, R`check("INCR", lambda: beats(0x100, 4, 4, "INCR"), [0x100, 0x104, 0x108, 0x10C])
check("INCR, unaligned start", lambda: beats(0x102, 4, 3, "INCR"), [0x102, 0x104, 0x108])
check("FIXED", lambda: beats(0x40, 4, 3, "FIXED"), [0x40] * 3)
check("WRAP", lambda: beats(0x38, 4, 4, "WRAP"), [0x38, 0x3C, 0x30, 0x34])
check("WRAP from the beginning", lambda: beats(0x40, 8, 2, "WRAP"), [0x40, 0x48])
check("WRAP 8 x 8", lambda: beats(0x70, 8, 8, "WRAP"), [0x70, 0x78, 0x40, 0x48, 0x50, 0x58, 0x60, 0x68])
check("256 is allowed for INCR", lambda: legal(0, 4, 256, "INCR"), True)
check("257 is not", lambda: legal(0, 4, 257, "INCR"), False)
check("0 is not", lambda: legal(0, 4, 0, "INCR"), False)
check("17 FIXED", lambda: legal(0, 4, 17, "FIXED"), False)
check("WRAP 3", lambda: legal(0, 4, 3, "WRAP"), False)
check("WRAP unaligned", lambda: legal(0x32, 4, 4, "WRAP"), False)
check("up to the border", lambda: legal(0xFF0, 4, 4, "INCR"), True)
check("across the border", lambda: legal(0xFF4, 4, 4, "INCR"), False)
check("unaligned start, last byte before the border", lambda: legal(0xFF1, 4, 4, "INCR"), True)
check("FIXED at the border", lambda: legal(0xFFC, 4, 16, "FIXED"), True)
check("WRAP at the end of the page", lambda: legal(0xFF8, 4, 4, "WRAP"), True)
check("split", lambda: split(0x0F00, 0x1300), [(0x0F00, 0x100), (0x1000, 0x1000), (0x2000, 0x200)])
check("split not needed", lambda: split(0x1000, 4096), [(0x1000, 4096)])`);

P(202, R`class ReadOrder:
    """Scoreboard for the order of AXI read transactions, one transfer each.
    Rule: responses with the same ID come in the order of their requests.
    Different IDs may overtake each other."""

    def __init__(self):
        pass

    def request(self, rid, addr):
        """AR handshake"""

    def response(self, rid, addr):
        """R handshake; addr is the address the data belong to. Return
        "ok"       it is the oldest open request of this ID (then it is done)
        "order"    it is open, but not the oldest of this ID (then it is done, too)
        "unknown"  there is no such open request"""
        return "ok"

    def open(self):
        """Number of requests without a response. At the end of the test it must be 0."""
        return 0`, R`def play(text):
    """ "A1:10 R1:10": request with ID 1 and address 10, then its response"""
    s, out = ReadOrder(), []
    for op in text.split():
        rid, addr = map(int, op[1:].split(":"))
        if op[0] == "A":
            s.request(rid, addr)
        else:
            out.append(s.response(rid, addr))
    return out, s.open()

check("one", lambda: play("A1:10 R1:10"), (["ok"], 0))
check("same ID in order", lambda: play("A1:10 A1:20 R1:10 R1:20"), (["ok", "ok"], 0))
check("other ID overtakes", lambda: play("A1:10 A2:20 R2:20 R1:10"), (["ok", "ok"], 0))
check("same ID overtakes", lambda: play("A1:10 A1:20 R1:20 R1:10"), (["order", "ok"], 0))
check("right address, wrong ID", lambda: play("A1:10 R2:10"), (["unknown"], 1))
check("answer without a question", lambda: play("R3:5"), (["unknown"], 0))
check("answered twice", lambda: play("A1:10 R1:10 R1:10"), (["ok", "unknown"], 0))
check("the same address twice", lambda: play("A1:10 A1:10 R1:10 R1:10"), (["ok", "ok"], 0))
check("still open", lambda: play("A1:10 A1:20 A2:30 R1:10"), (["ok"], 2))
check("two objects do not share anything", lambda: (play("A1:10"), play("R1:10")), (([], 1), (["unknown"], 0)))`);

V(203, `// AXI4-Lite subordinate with four registers of 32 bits at 00, 04, 08, 0C.
//   - write address and write data may come in any order or together
//   - bvalid only after both were accepted; bvalid and rvalid stay until ready
//   - wstrb selects the bytes
//   - address 10 and above: response SLVERR (2'b10), nothing changes, rdata 0
//   - after reset all registers are 0 and bvalid, rvalid are 0
module axil_regs (
  input  logic        aclk, aresetn,
  input  logic        awvalid, output logic awready, input  logic [4:0]  awaddr,
  input  logic        wvalid,  output logic wready,  input  logic [31:0] wdata, input logic [3:0] wstrb,
  output logic        bvalid,  input  logic bready,  output logic [1:0]  bresp,
  input  logic        arvalid, output logic arready, input  logic [4:0]  araddr,
  output logic        rvalid,  input  logic rready,  output logic [31:0] rdata, output logic [1:0] rresp
);
  // your code

endmodule`, `module tb;
  logic aclk = 0, aresetn = 0;
  logic awvalid = 0, awready, wvalid = 0, wready, bvalid, bready = 0, arvalid = 0, arready, rvalid, rready = 0;
  logic [4:0] awaddr = 0, araddr = 0;
  logic [31:0] wdata = 0, rdata;
  logic [3:0] wstrb = 0;
  logic [1:0] bresp, rresp;
  logic [31:0] m [0:3];
  int aw = 0, ww = 0, bb = 0;                 // accepted so far
  axil_regs dut (.*);
  always #5 aclk = ~aclk;
  always @(posedge aclk) if (aresetn) begin
    if (bvalid && bready) bb++;
    if (awvalid && awready) aw++;
    if (wvalid && wready) ww++;
  end
  always @(negedge aclk) if (aresetn && bvalid) expect_eq("bvalid only after address AND data", int'(aw > bb && ww > bb), 1);
  // Inputs change on the falling edge. da, dw: clocks before the address and the data come. db: before bready.
  task send_aw(input int n, input logic [4:0] a);
    repeat (n) @(negedge aclk);
    awvalid = 1; awaddr = a;
    @(posedge aclk); while (!awready) @(posedge aclk);
    @(negedge aclk) awvalid = 0; awaddr = 5'h1F;
  endtask
  task send_w(input int n, input logic [31:0] d, input logic [3:0] s);
    repeat (n) @(negedge aclk);
    wvalid = 1; wdata = d; wstrb = s;
    @(posedge aclk); while (!wready) @(posedge aclk);
    @(negedge aclk) wvalid = 0; wdata = 32'hDEADBEEF; wstrb = 4'hF;
  endtask
  task write(input string what, input logic [4:0] a, input logic [31:0] d, input logic [3:0] s, input int da, input int dw, input int db);
    int k;
    fork send_aw(da, a); send_w(dw, d, s); join
    while (!bvalid) @(negedge aclk);
    repeat (db) begin @(negedge aclk); expect_eq({what, ": bvalid stays"}, int'(bvalid), 1); end
    expect_eq({what, ": bresp"}, int'(bresp), (a < 16) ? 0 : 2);
    bready = 1; @(negedge aclk) bready = 0;
    expect_eq({what, ": only one response"}, int'(bvalid), 0);
    if (a < 16) for (k = 0; k < 4; k++) if (s[k]) m[a[3:2]][8*k +: 8] = d[8*k +: 8];
  endtask
  task read(input string what, input logic [4:0] a, input int db);
    arvalid = 1; araddr = a;
    @(posedge aclk); while (!arready) @(posedge aclk);
    @(negedge aclk) arvalid = 0; araddr = 5'h1F;
    while (!rvalid) @(negedge aclk);
    repeat (db) begin @(negedge aclk); expect_eq({what, ": rvalid stays"}, int'(rvalid), 1); end
    expect_eq({what, ": rdata"}, int'(rdata), (a < 16) ? int'(m[a[3:2]]) : 0);
    expect_eq({what, ": rresp"}, int'(rresp), (a < 16) ? 0 : 2);
    rready = 1; @(negedge aclk) rready = 0;
    expect_eq({what, ": only one answer"}, int'(rvalid), 0);
  endtask
  initial begin #200000; errors++; $display("ERROR the design does not answer"); $display("RESULT FAIL checks=%0d errors=%0d", checks, errors); $finish; end`, `  initial begin
    for (int i = 0; i < 4; i++) m[i] = 0;
    #12 expect_eq("no answers in reset", int'({bvalid, rvalid}), 0);
    @(negedge aclk) aresetn = 1;
    for (int i = 0; i < 4; i++) read("after reset", 5'(4 * i), 0);
    write("together", 5'h04, 32'h11223344, 4'hF, 0, 0, 0);
    read("together", 5'h04, 0);
    write("address first", 5'h08, 32'hAABBCCDD, 4'hF, 0, 4, 0);
    read("address first", 5'h08, 3);
    write("data first", 5'h0C, 32'h01020304, 4'hF, 4, 0, 3);
    read("data first", 5'h0C, 0);
    write("one byte", 5'h04, 32'hFFFFFFFF, 4'b0100, 0, 0, 0);
    read("one byte", 5'h04, 0);
    write("illegal address", 5'h14, 32'h0, 4'hF, 0, 0, 1);
    read("not written by mistake", 5'h04, 0);
    read("illegal address", 5'h10, 0);
    repeat (150) begin
      if ($urandom_range(0, 1) == 1) write("random write", 5'(4 * $urandom_range(0, 5)), $urandom, 4'($urandom), $urandom_range(0, 3), $urandom_range(0, 3), $urandom_range(0, 2));
      else read("random read", 5'(4 * $urandom_range(0, 5)), $urandom_range(0, 2));
    end`);
TASK17.src = {BUGFIFO};
}
