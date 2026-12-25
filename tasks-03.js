// Simulator tasks for Days 27 to 45: starter code and testbench. Text for them is in chapters-03.js.
// sv: true means the task needs full SystemVerilog, which Icarus does not support.
const TASK3 = {};
{
const TB = (head, body) => `\`timescale 1ns/1ps\n${head}\n  int checks = 0, errors = 0;\n  function void expect_eq(string what, int got, int want);\n    checks++;\n    if (got != want) begin\n      errors++;\n      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);\n    end\n  endfunction\n${body}\n    ${RES}\n    $finish;\n  end\nendmodule`;
const T = (n, design, head, body, sv = true) => { TASK3[n] = {design, tb: TB(head, body), sv}; };

T(27, `package pkt_pkg;
  typedef enum logic [1:0] {IDLE, READ, WRITE, ERR} op_t;
  // add a packed struct pkt_t here
endpackage

module pkt_dec import pkt_pkg::*; (
  input  logic [14:0] raw,
  output op_t         op,
  output logic [3:0]  addr,
  output logic [7:0]  data,
  output logic        ok
);
endmodule`, `module tb;
  import pkt_pkg::*;
  logic [14:0] raw;
  op_t op;
  logic [3:0] addr;
  logic [7:0] data;
  logic ok;
  pkt_dec dut (.raw(raw), .op(op), .addr(addr), .data(data), .ok(ok));`, `  initial begin
    for (int i = 0; i < 400; i++) begin
      raw = 15'($urandom);
      #1;
      expect_eq("op", int'(op), int'(raw[14:13]));
      expect_eq("addr", int'(addr), int'(raw[12:9]));
      expect_eq("data", int'(data), int'(raw[8:1]));
      expect_eq("ok", int'(ok), int'((^raw == 1'b0) && raw[14:13] != 2'd3));
    end`);

T(28, `package stats_pkg;
  function automatic int most_common(input int q[$]);
    // count each value in an associative array
    return q[0];
  endfunction
endpackage`, `module tb;
  import stats_pkg::*;
  int q[$];
  function automatic int slow(input int a[$]);
    int best = 0, bestn = 0, n;
    foreach (a[i]) begin
      n = 0;
      foreach (a[j]) if (a[j] == a[i]) n++;
      if (n > bestn || (n == bestn && a[i] < best)) begin best = a[i]; bestn = n; end
    end
    return best;
  endfunction`, `  initial begin
    for (int i = 0; i < 300; i++) begin
      q.delete();
      repeat ($urandom_range(20, 1)) q.push_back(int'($urandom_range(9, 0)) * 1000);
      expect_eq("most_common", most_common(q), slow(q));
    end`);

T(29, `module sat_acc (
  input  logic       clk, rst_n, clr, en,
  input  logic [7:0] d,
  output logic [7:0] sum
);
  logic [7:0] nxt;

  always_comb begin
    nxt = sum + d;
    if (nxt > 8'd255) nxt = 8'd255;
  end

  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n)   sum <= '0;
    else if (clr) sum <= '0;
    else if (en)  sum <= nxt;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, clr = 0, en = 0;
  logic [7:0] d = 0, sum;
  int m = 0;
  sat_acc dut (.clk(clk), .rst_n(rst_n), .clr(clr), .en(en), .d(d), .sum(sum));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 600; i++) begin
      en  = ($urandom_range(3, 0) != 0);
      clr = ($urandom_range(15, 0) == 0);
      d   = 8'($urandom);
      @(negedge clk);
      if (clr) m = 0;
      else if (en) m = (m + int'(d) > 255) ? 255 : m + int'(d);
      expect_eq("sum", int'(sum), m);
    end`, false);

T(30, `interface stream_if;
  logic       valid, ready;
  logic [7:0] data;
  // add modports: src drives valid and data, snk drives ready
endinterface

module stage (
  input logic clk, rst_n,
  stream_if   in,
  stream_if   out
);
  // one register of storage, full speed when out.ready stays 1
endmodule`, `module tb;
  logic clk = 0, rst_n = 0;
  stream_if a (), b ();
  logic [7:0] q[$];
  int moved = 0;
  stage dut (.clk(clk), .rst_n(rst_n), .in(a.snk), .out(b.src));
  always #5 clk = ~clk;
  always @(posedge clk) if (rst_n) begin
    if (b.valid && b.ready) begin
      if (q.size() == 0) expect_eq("extra word", 1, 0);
      else expect_eq("data", int'(b.data), int'(q.pop_front()));
      moved++;
    end
    if (a.valid && a.ready) q.push_back(a.data);
  end`, `  initial begin
    a.valid = 0; b.ready = 0; a.data = 0;
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int i = 0; i < 1000; i++) begin
      @(negedge clk);
      if (!(a.valid && !a.ready)) begin
        a.valid = (i < 500) ? ($urandom_range(3, 0) != 0) : 1'b1;
        a.data  = 8'($urandom);
      end
      b.ready = (i < 500) ? 1'($urandom) : 1'b1;
      #1;
      if (i > 510) expect_eq("full speed", int'(a.ready && b.valid), 1);
    end
    expect_eq("enough words", int'(moved > 600), 1);`);

T(31, `interface bus_if (input logic clk);
  logic       ack;
  logic [7:0] data;
  // sample ack just before the edge, drive data 2 ns after it
  clocking cb @(posedge clk);
    input  ack;
    output data;
  endclocking
endinterface`, `module tb;
  logic clk = 0;
  logic [7:0] v, old;
  bus_if b (.clk(clk));
  always #5 clk = ~clk;
  logic ack_was;
  always @(posedge clk) b.ack <= 1'($urandom);`, `  initial begin
    b.ack = 0; b.data = 0; old = 0;
    @(b.cb);
    for (int i = 0; i < 100; i++) begin
      @(negedge clk) ack_was = b.ack;
      v = old + 8'd1 + 8'($urandom_range(200, 0));
      @(b.cb);
      expect_eq("sampled ack", int'(b.cb.ack), int'(ack_was));
      b.cb.data <= v;
      #1 expect_eq("data 1 ns after edge", int'(b.data), int'(old));
      #2 expect_eq("data 3 ns after edge", int'(b.data), int'(v));
      old = v;
    end`);

T(32, `package pkt_pkg;
  class packet;
    bit [7:0] addr, data;
    int id;
    // id counts up from 0 over all packets: that needs one shared variable
    function new(bit [7:0] addr = 0, bit [7:0] data = 0);
    endfunction
    function bit parity();   // XOR of all bits of addr and data
      return 0;
    endfunction
    static function int count();   // packets made so far
      return 0;
    endfunction
  endclass
endpackage`, `module tb;
  import pkt_pkg::*;
  packet q[$], p;
  bit [7:0] a, d;`, `  initial begin
    expect_eq("count at start", packet::count(), 0);
    for (int i = 0; i < 100; i++) begin
      a = 8'($urandom); d = 8'($urandom);
      p = new(a, d);
      q.push_back(p);
      expect_eq("addr", int'(p.addr), int'(a));
      expect_eq("data", int'(p.data), int'(d));
      expect_eq("parity", int'(p.parity()), int'(^{a, d}));
      expect_eq("count", packet::count(), i + 1);
    end
    foreach (q[i]) expect_eq("id", q[i].id, i);`);

T(33, `package pkt_pkg;
  class packet;
    bit [7:0] addr;
    function new(bit [7:0] addr);
      this.addr = addr;
    endfunction
    function int bytes();          // header only
      return 2;
    endfunction
  endclass

  // burst: a packet with len data bytes after the header
  class burst extends packet;
    int len;
    function new(bit [7:0] addr, int len);
      super.new(0);
    endfunction
  endclass

  // crc_burst: a burst with one more byte at the end
  class crc_burst extends burst;
    function new(bit [7:0] addr, int len);
      super.new(addr, len);
    endfunction
  endclass
endpackage`, `module tb;
  import pkt_pkg::*;
  packet p; burst b; crc_burst t;
  bit [7:0] a;
  int n;`, `  initial begin
    for (int i = 0; i < 100; i++) begin
      a = 8'($urandom); n = $urandom_range(16, 1);
      p = new(a); b = new(a, n); t = new(a, n);
      expect_eq("packet bytes", p.bytes(), 2);
      expect_eq("burst bytes", b.bytes(), 2 + n);
      expect_eq("crc_burst bytes", t.bytes(), 3 + n);
      expect_eq("burst addr", int'(b.addr), int'(a));
      expect_eq("crc_burst addr", int'(t.addr), int'(a));
    end`);

T(34, `package chk_pkg;
  class checker_base;
    function bit ok(int v);
      return 1;
    endfunction
  endclass

  class even_check extends checker_base;
    function bit ok(int v);
      return v % 2 == 0;
    endfunction
  endclass

  // write range_check: ok when lo <= v <= hi, set by new(lo, hi)
  class range_check extends checker_base;
    function new(int lo, int hi);
    endfunction
  endclass

  function automatic int failures(checker_base list[$], int v);
    int n = 0;
    foreach (list[i]) if (!list[i].ok(v)) n++;
    return n;
  endfunction
endpackage`, `module tb;
  import chk_pkg::*;
  checker_base list[$];
  even_check e;
  range_check r1, r2;
  int v, want;`, `  initial begin
    e = new; r1 = new(10, 50); r2 = new(40, 90);
    list.push_back(e); list.push_back(r1); list.push_back(r2);
    for (int i = 0; i < 300; i++) begin
      v = (i < 6) ? 10 * (i + 4) : $urandom_range(100, 0);
      want = int'(v % 2 != 0) + int'(v < 10 || v > 50) + int'(v < 40 || v > 90);
      expect_eq("failures", failures(list, v), want);
    end`);

T(35, `package pkt_pkg;
  class header;
    int id;
  endclass

  class packet;
    header h;
    int    data[];
    function new();
      h = new;
    endfunction
    function packet copy();
      copy = new this;      // is this enough?
    endfunction
  endclass
endpackage`, `module tb;
  import pkt_pkg::*;
  packet a, b;
  int n;`, `  initial begin
    for (int i = 0; i < 100; i++) begin
      a = new;
      n = $urandom_range(8, 1);
      a.h.id = i; a.data = new[n];
      foreach (a.data[k]) a.data[k] = i * 10 + k;
      b = a.copy();
      expect_eq("copied id", b.h.id, i);
      expect_eq("copied size", b.data.size(), n);
      expect_eq("copied data", b.data[n-1], i * 10 + n - 1);
      a.h.id = -1; a.data[0] = -1;
      expect_eq("id after changing the original", b.h.id, i);
      expect_eq("data after changing the original", b.data[0], i * 10);
      b.h.id = -2;
      expect_eq("original id after changing the copy", a.h.id, -1);
    end`);

T(36, `interface bus_if (input logic clk);
  logic       valid, ready;
  logic [7:0] data;
endinterface

package drv_pkg;
  class driver;
    virtual bus_if vif;
    function new(virtual bus_if vif);
      this.vif = vif;
    endfunction
    // hold valid and data until a rising edge sees ready = 1,
    // then drop valid. Drive with <= on the clock edge.
    task send(bit [7:0] d);
      @(posedge vif.clk);
      vif.valid <= 1;
      vif.data  <= d;
      @(posedge vif.clk);
      vif.valid <= 0;
    endtask
  endclass
endpackage`, `module tb;
  import drv_pkg::*;
  logic clk = 0;
  bus_if b (.clk(clk));
  driver drv;
  bit [7:0] sent[$], got[$], d;
  logic stuck = 0;
  logic [7:0] held;
  always #5 clk = ~clk;
  always @(negedge clk) b.ready = ($urandom_range(2, 0) == 0);
  always @(posedge clk) begin
    if (b.valid === 1'b1 && b.ready) got.push_back(b.data);
    if (stuck) begin
      expect_eq("valid held", int'(b.valid === 1'b1), 1);
      expect_eq("data held", int'(b.data), int'(held));
    end
    stuck = (b.valid === 1'b1) && !b.ready;
    held  = b.data;
  end`, `  initial begin
    b.valid = 0; b.ready = 0; b.data = 0;
    drv = new(b);
    repeat (100) begin
      d = 8'($urandom);
      sent.push_back(d);
      drv.send(d);
      if ($urandom_range(3, 0) == 0) repeat (2) @(posedge clk);
    end
    repeat (20) @(posedge clk);
    expect_eq("words received", got.size(), sent.size());
    foreach (got[i]) if (i < sent.size()) expect_eq("word", int'(got[i]), int'(sent[i]));`);

T(37, `package txn_pkg;
  class txn;
    rand bit [7:0] a, b;
    rand bit [2:0] slot;    // must visit all 8 slots before repeating
    bit parity;             // XOR of all bits of a and b, set after every randomize
  endclass
endpackage`, `module tb;
  import txn_pkg::*;
  txn t;
  bit seen[256];
  bit [7:0] used;
  int distinct = 0;`, `  initial begin
    t = new;
    for (int i = 0; i < 400; i++) begin
      expect_eq("randomize", t.randomize(), 1);
      if (i % 8 == 0) used = 0;
      expect_eq("slot repeated early", int'(used[t.slot]), 0);
      used[t.slot] = 1;
      expect_eq("parity", int'(t.parity), int'(^{t.a, t.b}));
      if (!seen[t.a]) begin seen[t.a] = 1; distinct++; end
    end
    expect_eq("a takes many values", int'(distinct > 100), 1);`);

T(38, `package txn_pkg;
  class txn;
    rand bit [11:0] addr;   // byte address
    rand int        len;    // number of 4-byte words
    // 1. addr is a multiple of 4
    // 2. addr is inside 'h100 to 'h1FF
    // 3. len is 1 to 16
    // 4. the last byte does not go past 'h1FF
    constraint c_range { addr inside {['h100:'h1FF]}; len inside {[1:16]}; }
  endclass
endpackage`, `module tb;
  import txn_pkg::*;
  txn t;
  int last, short_n = 0, long_n = 0, top_n = 0;`, `  initial begin
    t = new;
    for (int i = 0; i < 500; i++) begin
      expect_eq("randomize", t.randomize(), 1);
      last = int'(t.addr) + 4 * t.len - 1;
      expect_eq("aligned", int'(t.addr % 4), 0);
      expect_eq("start in range", int'(t.addr >= 'h100 && t.addr <= 'h1FF), 1);
      expect_eq("len in range", int'(t.len >= 1 && t.len <= 16), 1);
      expect_eq("end in range", int'(last <= 'h1FF), 1);
      if (t.len <= 2) short_n++;
      if (t.len >= 15) long_n++;
      if (t.addr >= 'h1D0) top_n++;
    end
    expect_eq("short bursts seen", int'(short_n > 0), 1);
    expect_eq("long bursts seen", int'(long_n > 0), 1);
    expect_eq("high addresses seen", int'(top_n > 0), 1);`);

T(39, `package txn_pkg;
  typedef enum bit [1:0] {IDLE, READ, WRITE} op_t;
  class txn;
    rand op_t op;
    rand int  len;
    // op: READ 70%, WRITE 25%, IDLE 5%
    // IDLE has len 0, READ has len 1 to 4, WRITE has len 1 to 8
    constraint c_len { len inside {[0:8]}; }
  endclass
endpackage`, `module tb;
  import txn_pkg::*;
  txn t;
  int n[3];
  localparam N = 2000;`, `  initial begin
    t = new;
    for (int i = 0; i < N; i++) begin
      expect_eq("randomize", t.randomize(), 1);
      n[int'(t.op)]++;
      case (t.op)
        IDLE:  expect_eq("IDLE len", t.len, 0);
        READ:  expect_eq("READ len ok", int'(t.len inside {[1:4]}), 1);
        WRITE: expect_eq("WRITE len ok", int'(t.len inside {[1:8]}), 1);
        default: expect_eq("legal op", 0, 1);
      endcase
    end
    $display("IDLE %0d READ %0d WRITE %0d of %0d", n[0], n[1], n[2], N);
    expect_eq("READ near 70%",  int'(n[1] > N * 63 / 100 && n[1] < N * 77 / 100), 1);
    expect_eq("WRITE near 25%", int'(n[2] > N * 19 / 100 && n[2] < N * 31 / 100), 1);
    expect_eq("IDLE near 5%",   int'(n[0] > N * 2 / 100 && n[0] < N * 9 / 100), 1);`);

T(40, `package gen_pkg;
  class txn;
    rand bit [7:0] addr;
    rand bit [4:0] len;
    constraint legal { len inside {[1:8]}; }
  endclass

  class maker;
    // a legal txn with len 1 or 2
    function txn tiny();
      tiny = new;
      void'(tiny.randomize());
    endfunction
    // a legal txn at exactly this address
    function txn at(bit [7:0] addr);
      at = new;
      void'(at.randomize() with { addr == addr; });
    endfunction
    // an illegal txn on purpose: len above 8
    function txn too_long();
      too_long = new;
      void'(too_long.randomize() with { len > 8; });
    endfunction
  endclass
endpackage`, `module tb;
  import gen_pkg::*;
  maker m;
  txn t;
  bit [7:0] a, first;
  int moved = 0;`, `  initial begin
    m = new;
    for (int i = 0; i < 100; i++) begin
      t = m.tiny();
      expect_eq("tiny len", int'(t.len inside {1, 2}), 1);
      if (i == 0) first = t.addr; else if (t.addr != first) moved++;
      a = 8'($urandom);
      t = m.at(a);
      expect_eq("exact address", int'(t.addr), int'(a));
      expect_eq("still legal", int'(t.len inside {[1:8]}), 1);
      t = m.too_long();
      expect_eq("too long", int'(t.len > 8), 1);
    end
    expect_eq("addr stays random", int'(moved > 50), 1);`);

T(41, `package cfg_pkg;
  typedef enum bit {SLOW, FAST} mode_t;
  class cfg;
    rand mode_t    mode;
    rand int       div;      // FAST: 1. SLOW: 2 to 8
    rand bit [3:0] a, b;     // a + b must be at most 15
    rand int       wait_n;   // 0 to 9 cycles
    constraint c_div  { div inside {[2:8]}; }
    constraint c_fast { mode == FAST -> div == 1; }
    constraint c_sum  { a + b <= 4'd15; }
    constraint c_wait { wait_n < 10; }
  endclass
endpackage`, `module tb;
  import cfg_pkg::*;
  cfg c;
  int fast = 0, slow = 0;`, `  initial begin
    c = new;
    for (int i = 0; i < 400; i++) begin
      expect_eq("randomize", c.randomize(), 1);
      if (c.mode == FAST) fast++; else slow++;
      expect_eq("div ok", int'((c.mode == FAST) ? c.div == 1 : c.div inside {[2:8]}), 1);
      expect_eq("a + b ok", int'(int'(c.a) + int'(c.b) <= 15), 1);
      expect_eq("wait_n ok", int'(c.wait_n inside {[0:9]}), 1);
    end
    expect_eq("FAST seen", int'(fast > 0), 1);
    expect_eq("SLOW seen", int'(slow > 0), 1);`);

T(42, `package to_pkg;
  // Wait for work_ns, but no longer than limit_ns.
  // timed_out = 1 if the limit came first. Return as soon as either ends.
  // Threads that the caller started must stay alive.
  task automatic run_limited(input int work_ns, limit_ns, output bit timed_out);
    #(work_ns * 1ns);
    timed_out = 0;
  endtask
endpackage`, `module tb;
  import to_pkg::*;
  int ticks = 0, w, l;
  bit to;
  realtime t0;`, `  initial begin
    fork
      forever begin #10ns; ticks++; end
    join_none
    for (int i = 0; i < 50; i++) begin
      w = $urandom_range(40, 1);
      do l = $urandom_range(40, 1); while (l == w);
      t0 = $realtime;
      run_limited(w, l, to);
      expect_eq("timed_out", int'(to), int'(l < w));
      expect_eq("time taken", int'(($realtime - t0) / 1ns), (l < w) ? l : w);
    end
    w = ticks;
    #100ns;
    expect_eq("caller's thread alive", int'(ticks > w + 5), 1);`);

T(43, `package gen_pkg;
  class txn;
    int id;
  endclass

  class generator;
    mailbox #(txn) mb;
    function new(mailbox #(txn) mb);
      this.mb = mb;
    endfunction
    // put n transactions with id 0, 1, 2 ... into the mailbox
    task run(int n);
      txn t = new;
      for (int i = 0; i < n; i++) begin
        t.id = i;
        mb.put(t);
      end
    endtask
  endclass
endpackage`, `module tb;
  import gen_pkg::*;
  mailbox #(txn) mb;
  generator g;
  txn got[$], x;
  bit done = 0;`, `  initial begin
    mb = new(4);
    g = new(mb);
    fork
      begin g.run(20); done = 1; end
    join_none
    #1;
    expect_eq("blocked when full", int'(done), 0);
    expect_eq("mailbox holds 4", mb.num(), 4);
    for (int i = 0; i < 20; i++) begin
      mb.get(x);
      got.push_back(x);
      #1;
    end
    expect_eq("generator finished", int'(done), 1);
    expect_eq("nothing left", mb.num(), 0);
    foreach (got[i]) expect_eq("id", got[i].id, i);`);

T(44, `package bus_pkg;
  class shared_bus;
    int owner = -1, clashes = 0, total = 0;
    event done;                 // trigger it when total reaches 20
    // one transfer at a time: add a semaphore
    task xfer(int id);
      owner = id;
      #3ns;
      if (owner != id) clashes++;
      total++;
      owner = -1;
    endtask
  endclass
endpackage`, `module tb;
  import bus_pkg::*;
  shared_bus b;
  bit saw_done = 0;
  realtime t_done;`, `  initial begin
    b = new;
    fork
      begin @(b.done); saw_done = 1; t_done = $realtime; end
    join_none
    fork
      repeat (5) b.xfer(0);
      repeat (5) b.xfer(1);
      repeat (5) b.xfer(2);
      repeat (5) b.xfer(3);
    join
    #1ns;
    expect_eq("clashes", b.clashes, 0);
    expect_eq("transfers", b.total, 20);
    expect_eq("done seen", int'(saw_done), 1);
    expect_eq("done time", int'(t_done / 1ns), 60);`);

T(45, `package sb_pkg;
  class scoreboard;
    mailbox #(byte unsigned) exp_mb, act_mb;   // expected and actual data
    bit bad = 0;
    function new(mailbox #(byte unsigned) exp_mb, act_mb);
      this.exp_mb = exp_mb;
      this.act_mb = act_mb;
    endfunction
    // compare in order, for ever
    task run();
      byte unsigned e, a;
      forever begin
        exp_mb.get(e);
        act_mb.get(a);
        if (a != e) bad = 1;
      end
    endtask
    // called once at the end of the test: anything missing or extra?
    function void check_end();
    endfunction
  endclass
endpackage`, `module tb;
  import sb_pkg::*;
  string names[4] = '{"correct design", "last word lost", "one bit wrong", "extra word at the end"};
  mailbox #(byte unsigned) e[4], a[4];
  scoreboard sb[4];
  byte unsigned d;`, `  initial begin
    foreach (sb[i]) begin
      e[i] = new; a[i] = new; sb[i] = new(e[i], a[i]);
    end
    fork
      sb[0].run(); sb[1].run(); sb[2].run(); sb[3].run();
    join_none
    for (int k = 0; k < 50; k++) begin
      d = 8'($urandom);
      foreach (e[i]) e[i].put(d);
      #5;
      a[0].put(d);
      if (k != 49) a[1].put(d);
      a[2].put(k == 20 ? d ^ 8'h10 : d);
      a[3].put(d);
      #5;
    end
    a[3].put(8'h55);
    #5;
    foreach (sb[i]) begin
      sb[i].check_end();
      expect_eq(names[i], int'(sb[i].bad), int'(i != 0));
    end`);
}
