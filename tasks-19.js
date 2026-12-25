// Tasks for November (Days 214 to 233): revision with the questions of the second round. Needs chapters-lib.js. Used by chapters-19.js and chapters-20.js.
const TASK19 = {};
{
const V = (n, design, head, body, sv = false) => { TASK19[n] = {design, tb: svTB(head, body), sv}; };
const U = (n, ...x) => { TASK19[n] = uvmTask(...x); }, C = UC, P = UP;
const PY = (n, ...x) => { TASK19[n] = pyTask(...x); }, R = String.raw;

V(214, `// UART receiver, 8 data bits, no parity, CPB clocks for each bit (CPB is even).
// The line is 1 when idle. Frame: start bit 0, eight data bits (lowest first), stop bit 1.
//   - rx comes from outside: two flip-flops first
//   - sample each bit in its middle
//   - if the line is 1 again in the middle of the start bit, it was only a glitch: back to idle
//   - valid is 1 for one clock with the byte in data, only if the stop bit is 1
//   - ferr is 1 for one clock if the stop bit is 0
module uart_rx #(parameter int CPB = 8) (
  input  logic       clk, rst_n, rx,
  output logic       valid, ferr,
  output logic [7:0] data
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, rx = 1, valid, ferr;
  logic [7:0] data, last = 0, x;
  int nv = 0, ne = 0;
  uart_rx #(8) dut (.*);
  always #5 clk = ~clk;
  always @(negedge clk) if (rst_n) begin
    if (valid === 1) begin nv++; last = data; end
    if (ferr === 1) ne++;
  end
  // one frame, each bit takes t ns
  task send(input logic [7:0] b, input logic stop, input int t);
    rx = 0; #(t);
    for (int i = 0; i < 8; i++) begin rx = b[i]; #(t); end
    rx = stop; #(t);
    rx = 1;
  endtask`, `  initial begin
    #42 rst_n = 1;
    #203;
    expect_eq("nothing received while idle", nv + ne, 0);
    send(8'h53, 1, 80); #100;
    expect_eq("number of bytes", nv, 1);
    expect_eq("lowest bit first", int'(last), 'h53);
    for (int i = 0; i < 40; i++) begin           // without a pause between the frames
      x = 8'($urandom);
      send(x, 1, 80); #20;
      expect_eq("random byte", int'(last), int'(x));
    end
    #100;
    expect_eq("each byte once", nv, 41);
    rx = 0; #20 rx = 1; #900;                    // a glitch of two clocks
    expect_eq("a glitch is no start bit", nv + ne, 41);
    send(8'hA5, 0, 80); #300;
    expect_eq("stop bit 0: no valid", nv, 41);
    expect_eq("stop bit 0: one ferr", ne, 1);
    send(8'h0F, 1, 80); #100;
    expect_eq("the next byte is good again", int'(last), 'h0F);
    send(8'hC7, 1, 83); #100;                    // the sender is almost 4 percent slower
    expect_eq("slow sender", int'(last), 'hC7);
    send(8'h38, 1, 77); #100;
    expect_eq("fast sender", int'(last), 'h38);
    expect_eq("all bytes", nv, 44);`);

PY(215, R`def arrival(gates, start):
    """gates: list of (output, delay, [inputs]) in the right order: inputs come first.
    start: dict name -> arrival time of the flip-flop outputs.
    Return a dict name -> latest arrival time, for the start points and all gates."""
    return dict(start)


def worst_path(gates, start, end):
    """Names from the start point to end along the slowest path."""
    return [end]


def fmax(gates, start, ends, setup):
    """Highest frequency in MHz, times are in ns: 1000 / smallest possible period."""
    return 0.0


def hold_ok(gates, start, end, hold):
    """True if the EARLIEST change at end comes at least hold after the clock edge (no skew)."""
    return True`, R`S = {"q1": 0.2, "q2": 0.3}
G = [("a", 1.0, ["q1", "q2"]), ("b", 0.5, ["q2"]), ("c", 0.8, ["a", "b"]), ("d", 0.1, ["b", "q1"])]
rd = lambda x: round(x, 6)
check("arrival of a: the later input counts", lambda: rd(arrival(G, S)["a"]), 1.3)
check("arrival of c", lambda: rd(arrival(G, S)["c"]), 2.1)
check("arrival of d", lambda: rd(arrival(G, S)["d"]), 0.9)
check("start points are included", lambda: arrival(G, S)["q2"], 0.3)
check("start stays unchanged", lambda: (arrival(G, S), sorted(S))[1], ["q1", "q2"])
check("worst path to c", lambda: worst_path(G, S, "c"), ["q2", "a", "c"])
check("worst path to d", lambda: worst_path(G, S, "d"), ["q2", "b", "d"])
check("a start point is its own path", lambda: worst_path(G, S, "q1"), ["q1"])
check("fmax", lambda: rd(fmax(G, S, ["c", "d"], 0.4)), 400.0)
check("fmax, only d", lambda: rd(fmax(G, S, ["d"], 0.1)), 1000.0)
check("hold at d: the short way over q1", lambda: hold_ok(G, S, "d", 0.35), False)
check("hold at d with 0.25", lambda: hold_ok(G, S, "d", 0.25), True)
check("hold at c", lambda: hold_ok(G, S, "c", 1.55), True)
check("hold directly behind a flop", lambda: hold_ok(G, S, "q1", 0.25), False)`);

V(216, `// A push button (asynchronous, 0 = not pressed) that bounces.
//   - two flip-flops first
//   - level changes only after the synchronized input was different from level
//     for N clocks one after the other. One clock equal: begin counting again.
//   - press is 1 for exactly one clock, the first one in which level is 1
module debounce #(parameter int N = 5) (
  input  logic clk, rst_n, btn,
  output logic level, press
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, btn = 0, level, press, held = 0;
  int np = 0, wrong = 0;
  debounce #(5) dut (.*);
  always #5 clk = ~clk;
  always @(negedge clk) begin
    if (press === 1) begin np++; if (level !== 1 || held !== 0) wrong++; end
    held = level;
  end
  task hold(input logic v, input int n); btn = v; repeat (n) @(negedge clk); endtask`, `  initial begin
    #12 rst_n = 1;
    #1 rst_n = 0;
    #1 expect_eq("reset without a clock edge", int'(level), 0);
    @(negedge clk) rst_n = 1;
    hold(0, 10);
    expect_eq("nothing pressed", np, 0);
    hold(1, 4); hold(0, 12);
    expect_eq("4 clocks are too short", int'(level) + np, 0);
    repeat (6) begin hold(1, 3); hold(0, 1); end
    expect_eq("bouncing: counting begins again each time", int'(level) + np, 0);
    hold(0, 10);
    hold(1, 6);
    expect_eq("two flops and 4 of 5 clocks: not yet", int'(level), 0);
    hold(1, 1);
    expect_eq("two flops and 5 clocks", int'(level), 1);
    hold(1, 30);
    expect_eq("one press only", np, 1);
    hold(0, 4); hold(1, 12);
    expect_eq("bouncing when released", int'(level), 1);
    hold(0, 7);
    expect_eq("released after the same time", int'(level), 0);
    hold(0, 5); hold(1, 12); hold(0, 12);
    expect_eq("second press", np, 2);
    expect_eq("press only in the first clock of level", wrong, 0);`);

V(217, `// Bytes in, words of 32 bits out. Both sides with valid/ready.
//   - the first byte of a word goes to bits 7:0
//   - in_last ends the packet: the word goes out even if it is not full,
//     missing bytes are 0, out_n = number of bytes in it (1 to 4), out_last = 1
//   - while out_valid = 1 and out_ready = 0, all outputs stay
//   - without waiting on the output the input never waits: one byte per clock
module pack (
  input  logic        clk, rst_n,
  input  logic        in_valid,
  output logic        in_ready,
  input  logic [7:0]  in_data,
  input  logic        in_last,
  output logic        out_valid,
  input  logic        out_ready,
  output logic [31:0] out_data,
  output logic [2:0]  out_n,
  output logic        out_last
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, in_valid = 0, in_ready, in_last = 0, out_valid, out_ready = 1, out_last;
  logic [7:0]  in_data = 0;
  logic [31:0] out_data;
  logic [2:0]  out_n;
  logic [35:0] m [0:4095];
  logic [35:0] prev;
  logic [31:0] w = 0;
  logic wait_out = 0, took = 0;
  int k = 0, nw = 0, nr = 0, pi = 100, po = 100, stall = 0, bytes = 0;
  pack dut (.*);
  always #5 clk = ~clk;
  always @(posedge clk) if (rst_n) begin
    if (wait_out) expect_eq("outputs stay until out_ready", int'({out_valid, out_last, out_n, out_data} === {1'b1, prev}), 1);
    wait_out = out_valid && !out_ready;
    prev = {out_last, out_n, out_data};
    if (out_valid && out_ready) begin
      expect_eq("out_data", int'(out_data), (nr < nw) ? int'(m[nr][31:0]) : -1);
      expect_eq("out_n and out_last", int'({out_last, out_n}), (nr < nw) ? int'(m[nr][35:32]) : -1);
      nr++;
    end
    took = in_valid && in_ready;
    if (in_valid && !in_ready) stall++;
    if (took) begin
      w[8*k +: 8] = in_data; k++; bytes++;
      if (k == 4 || in_last) begin m[nw] = {in_last, 3'(k), w}; nw++; k = 0; w = 0; end
    end
  end
  always @(negedge clk) if (rst_n) begin
    if (!in_valid || took) begin
      in_valid = $urandom_range(0, 99) < pi;
      in_data  = 8'($urandom);
      in_last  = $urandom_range(0, 5) == 0;
    end
    out_ready = $urandom_range(0, 99) < po;
  end`, `  initial begin
    #12 expect_eq("out_valid is 0 in reset", int'(out_valid), 0);
    @(negedge clk) rst_n = 1;
    repeat (300) @(negedge clk);
    expect_eq("the input never waits if the output is free", stall, 0);
    pi = 70; po = 40;
    repeat (1500) @(negedge clk);
    pi = 30; po = 90;
    repeat (500) @(negedge clk);
    pi = 0; po = 100;
    repeat (20) @(negedge clk);
    expect_eq("no word lost", nr, nw);
    expect_eq("enough traffic", int'(bytes > 800 && nw > 250), 1);`);

V(219, `package cfg_pkg;
  // 1. A singleton: there is exactly one object of this class in the whole simulation.
  //    get() creates it at the first call. Nobody else can call new.
  class counter;
    int n = 0;
    function new();
    endfunction
    static function counter get();
      counter c = new;
      return c;
    endfunction
  endclass

  // 2. Callbacks: driver calls pre_send of all registered objects, in their order.
  //    If one of them returns 0, the item is not sent, and the rest is not asked.
  class callback;
    virtual function bit pre_send(ref int data);
      return 1;
    endfunction
  endclass

  class driver;
    int sent[$];
    function void add(callback cb);
    endfunction
    function void send(int data);
      sent.push_back(data);
    endfunction
  endclass
endpackage`, `module tb;
  import cfg_pkg::*;
  int calls = 0;
  class plus1 extends callback;
    virtual function bit pre_send(ref int data);
      data = data + 1; calls++; return 1;
    endfunction
  endclass
  class times2 extends callback;
    virtual function bit pre_send(ref int data);
      data = data * 2; calls++; return 1;
    endfunction
  endclass
  class drop_big extends callback;
    virtual function bit pre_send(ref int data);
      calls++; return data < 50;
    endfunction
  endclass
  counter a, b;
  driver d, e;
  plus1 p = new; times2 t = new; drop_big g = new;`, `  initial begin
    a = counter::get(); a.n = 7;
    b = counter::get();
    expect_eq("get returns the same object", int'(a == b), 1);
    expect_eq("and its value", b.n, 7);
    d = new; e = new;
    d.send(5);
    expect_eq("without callbacks", (d.sent.size() == 1) ? d.sent[0] : -1, 5);
    d.add(p); d.add(t); d.add(g);
    d.send(5);
    expect_eq("first plus 1, then times 2", (d.sent.size() == 2) ? d.sent[1] : -1, 12);
    calls = 0;
    d.send(40);
    expect_eq("82 is dropped", d.sent.size(), 2);
    expect_eq("all three were asked", calls, 3);
    e.add(g); e.add(p);
    calls = 0;
    e.send(60);
    expect_eq("dropped by the first one", e.sent.size(), 0);
    expect_eq("the second is not asked any more", calls, 1);
    e.send(10);
    expect_eq("each driver has its own list", (e.sent.size() == 1) ? e.sent[0] : -1, 11);`, true);

V(220, `package queens_pkg;
  // N queens on a board of N x N. row q has its queen in column col[q].
  // No two may share a column or a diagonal.
  class queens;
    localparam int N = 6;
    rand int col [N];
    constraint range { foreach (col[i]) col[i] inside {[0:N-1]}; }
  endclass

  // A frame uses the first n of 12 bytes. They add up to exactly total.
  // No used byte is 0, no two used neighbors are equal.
  // All bytes behind the frame are 0.
  class frame;
    rand bit [7:0] b [12];
    rand int       n;
    rand int       total;
    constraint t { total inside {[100:300]}; }
    constraint s { n inside {[4:12]}; }
  endclass
endpackage`, `module tb;
  import queens_pkg::*;
  queens q = new;
  frame  f = new;
  int bad, sum, ok, tail, seen [int], sizes [int];`, `  initial begin
    for (int k = 0; k < 20; k++) begin
      ok = q.randomize();
      bad = 0;
      for (int i = 0; i < 6; i++) begin
        if (q.col[i] < 0 || q.col[i] > 5) bad++;
        for (int j = 0; j < i; j++)
          if (q.col[i] == q.col[j] || q.col[i] - q.col[j] == i - j || q.col[j] - q.col[i] == i - j) bad++;
      end
      expect_eq("queens: randomize works", ok, 1);
      expect_eq("queens: no attack", bad, 0);
      seen[q.col[0]] = 1;
    end
    expect_eq("queens: more than one solution", int'(seen.size() > 1), 1);
    for (int k = 0; k < 12; k++) begin
      ok = f.randomize();
      sum = 0; bad = 0; tail = 0;
      foreach (f.b[i])
        if (i < f.n) begin
          sum += int'(f.b[i]);
          if (f.b[i] == 0) bad++;
          if (i > 0 && f.b[i] == f.b[i-1]) bad++;
        end
        else if (f.b[i] != 0) tail++;
      expect_eq("frame: randomize works", ok, 1);
      expect_eq("frame: sum is total", sum, f.total);
      expect_eq("frame: no 0, neighbors differ", bad, 0);
      expect_eq("frame: 0 behind the frame", tail, 0);
      expect_eq("frame: total from 100 to 300", int'(f.total >= 100 && f.total <= 300), 1);
      expect_eq("frame: 4 to 12 bytes", int'(f.n >= 4 && f.n <= 12), 1);
      sizes[f.n] = 1;
    end
    expect_eq("frame: different sizes", int'(sizes.size() > 1), 1);`, true);

V(221, `package pool_pkg;
  // A job takes ns nanoseconds.
  class job;
    static int running = 0, peak = 0, done = 0;
    int ns;
    function new(int ns); this.ns = ns; endfunction
    task run();
      running++;
      if (running > peak) peak = running;
      #(ns * 1ns);
      running--; done++;
    endtask
  endclass

  // Start the jobs in their order, at most n at the same time.
  // As soon as one is finished the next one begins.
  // Return when ALL are finished. Do not touch other threads of the caller.
  task automatic run_pool(job jobs[$], int n);
    foreach (jobs[i]) jobs[i].run();
  endtask
endpackage`, `module tb;
  import pool_pkg::*;
  int other = 0;
  task automatic try_it(int t [$], int n, int want_ns, string what);
    job q[$];
    realtime t0;
    foreach (t[i]) begin job j = new(t[i]); q.push_back(j); end
    job::peak = 0; job::done = 0;
    t0 = $realtime;
    run_pool(q, n);
    expect_eq({what, ": time in ns"}, int'(($realtime - t0) / 1ns), want_ns);
    expect_eq({what, ": all finished"}, job::done, t.size());
    expect_eq({what, ": most at the same time"}, job::peak, (n < t.size()) ? n : t.size());
  endtask`, `  initial begin
    try_it('{10, 10, 10, 10}, 2, 20, "4 equal jobs, 2 at a time");
    try_it('{50, 10, 10, 10, 10}, 2, 50, "one long job");
    try_it('{10, 20, 30}, 8, 30, "more places than jobs");
    try_it('{5, 6, 7}, 1, 18, "one at a time");
    try_it('{30, 10, 20, 5}, 3, 30, "the free place is used at once");
    fork
      begin #200ns; other = 1; end
    join_none
    try_it('{10, 10}, 2, 10, "a second thread of the caller is running");
    #300ns;
    expect_eq("the other thread was not killed", other, 1);`, true);

V(222, `// A memory port. Requests: req with addr, accepted when gnt = 1.
// Data: rvalid, one answer for each accepted request, in order.
// At most 4 requests may be open. Count the failures of each rule.
module port_check (
  input logic       clk, rst_n, req, gnt, rvalid,
  input logic [7:0] addr,
  output int        f1, f2, f3, f4
);
  initial begin f1 = 0; f2 = 0; f3 = 0; f4 = 0; end
  // Number of open requests before this clock edge. You may need it.
  int open;
  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) open <= 0;
    // your code

  default clocking cb @(posedge clk); endclocking
  default disable iff (!rst_n);
  // 1. While req waits for gnt, req stays 1 and addr stays the same.
  a1: assert property (1) else f1++;
  // 2. No rvalid without an open request. (An answer in the clock of the grant is too early.)
  a2: assert property (1) else f2++;
  // 3. No request is accepted while 4 are open, unless an answer comes in the same clock.
  a3: assert property (1) else f3++;
  // 4. A waiting request gets its gnt at the latest in the 3rd clock after it rose.
  a4: assert property (1) else f4++;
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, req = 0, gnt = 0, rvalid = 0;
  logic [7:0] addr = 0;
  int f1, f2, f3, f4, o1 = 0, o2 = 0, o3 = 0, o4 = 0;
  port_check dut (.*);
  always #5 clk = ~clk;
  // one clock
  task d(logic r, logic g, logic v, logic [7:0] a = 8'h10);
    req = r; gnt = g; rvalid = v; addr = a;
    @(negedge clk);
  endtask
  task look(string what, int want);
    int m;
    d(0,0,0); d(0,0,0); d(0,0,0);
    m = int'(f1 > o1) | (int'(f2 > o2) << 1) | (int'(f3 > o3) << 2) | (int'(f4 > o4) << 3);
    expect_eq(what, m, want);
    rst_n = 0; d(0,0,0); rst_n = 1; d(0,0,0);
    o1 = f1; o2 = f2; o3 = f3; o4 = f4;
  endtask`, `  initial begin
    d(0,0,0); rst_n = 1; d(0,0,0);
    d(1,1,0); d(0,0,1);                                                look("one read", 0);
    d(1,0,0); d(1,0,0); d(1,0,0); d(1,1,0); d(0,0,1);                  look("gnt in the 3rd clock after", 0);
    d(1,1,0,1); d(1,1,0,2); d(1,1,0,3); d(1,1,0,4); d(0,0,1); d(0,0,1); d(0,0,1); d(0,0,1);   look("four open", 0);
    d(1,1,0); d(1,1,0); d(1,1,0); d(1,1,0); d(1,1,1); d(0,0,1); d(0,0,1); d(0,0,1); d(0,0,1); look("the fifth with an answer in the same clock", 0);
    d(1,1,0); d(1,1,1); d(1,1,1); d(0,0,1);                            look("answer and grant together", 0);
    d(1,0,0); d(0,0,0); d(0,1,0);                                      look("req is taken back", 1);
    d(1,0,0,5); d(1,1,0,6); d(0,0,1);                                  look("addr changes while waiting", 1);
    d(0,0,1);                                                          look("answer without a request", 2);
    d(1,1,1);                                                          look("answer in the clock of the grant", 2);
    d(1,1,0); d(0,0,1); d(0,0,1);                                      look("one answer too many", 2);
    d(1,1,0); d(1,1,0); d(1,1,0); d(1,1,0); d(1,1,0); d(0,0,1); d(0,0,1); d(0,0,1); d(0,0,1); d(0,0,1); look("a fifth request", 4);
    d(1,0,0); d(1,0,0); d(1,0,0); d(1,0,0); d(1,1,0); d(0,0,1);        look("gnt too late", 8);`, true);

U(224, P(C('slow_drv', 'uvm_component', `  int q[$];        // work that still has to be done, 10 ns for each entry
  int done = 0;
  task run_phase(uvm_phase phase);
    forever begin
      wait (q.size() > 0);
      #10;
      void'(q.pop_front());
      done++;
    end
  endtask
  // The test drops its objection while work is still in q. Do not let the phase
  // end before q is empty. Do not change the test and do not wait longer than needed.
  // UVM calls phase_ready_to_end at the moment when nobody objects any more.
`)), ind(C('test', 'uvm_test', `  slow_drv a, b;
  realtime t_end;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    a = slow_drv::type_id::create("a", this);
    b = slow_drv::type_id::create("b", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #5;
    repeat (3) a.q.push_back(1);
    repeat (7) b.q.push_back(1);
    phase.drop_objection(this);
  endtask
  function void extract_phase(uvm_phase phase);
    super.extract_phase(phase);
    t_end = $realtime;
  endfunction
  function void report_phase(uvm_phase phase);
    super.report_phase(phase);
    expect_eq("a has done everything", a.done, 3);
    expect_eq("b has done everything", b.done, 7);
    expect_eq("the phase ends at once afterwards (ns)", int'(t_end / 1ns), 75);
  endfunction
`)), `    expect_eq("checks that ran", checks, 3);`);

V(225, `// A factory without UVM. This is how uvm_factory works inside.
package fac_pkg;
  virtual class base;
    pure virtual function string kind();
  endclass

  // A proxy knows how to create one type.
  virtual class proxy;
    pure virtual function base create_it();
  endclass

  class registry #(type T = int) extends proxy;
    virtual function base create_it();
      T t = new;
      return t;
    endfunction
  endclass

  class factory;
    static proxy  types [string];        // name -> proxy
    static string over  [string];        // name -> name that is created instead

    static function void register(string name, proxy p);
    endfunction
    static function void set_override(string from, string to);
    endfunction
    // The object of the type, after overrides. An override can lead to another one.
    // Unknown name, or overrides that go in a circle: null.
    static function base create(string name);
      return null;
    endfunction
  endclass
endpackage`, `module tb;
  import fac_pkg::*;
  class drv  extends base; virtual function string kind(); return "drv";  endfunction endclass
  class fast extends base; virtual function string kind(); return "fast"; endfunction endclass
  class bad  extends base; virtual function string kind(); return "bad";  endfunction endclass
  registry #(drv)  r1 = new;
  registry #(fast) r2 = new;
  registry #(bad)  r3 = new;
  base x, y;
  function automatic int is(string name, string want);
    base b = factory::create(name);
    if (b == null) return int'(want == "null");
    return int'(b.kind() == want);
  endfunction`, `  initial begin
    factory::register("drv", r1); factory::register("fast", r2); factory::register("bad", r3);
    expect_eq("create drv", is("drv", "drv"), 1);
    expect_eq("create fast", is("fast", "fast"), 1);
    expect_eq("unknown name", is("none", "null"), 1);
    x = factory::create("drv"); y = factory::create("drv");
    expect_eq("each call makes a new object", int'(x != null && x != y), 1);
    factory::set_override("drv", "fast");
    expect_eq("override", is("drv", "fast"), 1);
    expect_eq("others are untouched", is("bad", "bad"), 1);
    factory::set_override("fast", "bad");
    expect_eq("override of an override", is("drv", "bad"), 1);
    factory::set_override("bad", "nobody");
    expect_eq("override to an unknown type", is("drv", "null"), 1);
    factory::set_override("bad", "drv");
    expect_eq("a circle gives null and does not hang", is("drv", "null"), 1);
    factory::set_override("drv", "drv");
    expect_eq("back to the type itself", is("drv", "drv"), 1);`, true);

U(226, P(`class item extends uvm_sequence_item;
  \`uvm_object_utils(item)
  int id;
  function new(string name = "item");
    super.new(name);
  endfunction
endclass

` + C('driver', 'uvm_driver #(item)', `  int got[$];
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      #10;
      got.push_back(req.id);
      seq_item_port.item_done();
    end
  endtask
`) + `
class base_seq extends uvm_sequence #(item);
  \`uvm_object_utils(base_seq)
  int first = 0, n = 1;
  function new(string name = "base_seq");
    super.new(name);
  endfunction
  // n items with the ids first, first + 1, ...
  task send();
    for (int i = 0; i < n; i++) begin
      req = item::type_id::create("req");
      start_item(req);
      req.id = first + i;
      finish_item(req);
    end
  endtask
  task body();
    send();
  endtask
endclass

// 1. Its items come one after the other, nobody may get in between.
//    It waits politely until it is its turn.
class block_seq extends base_seq;
  \`uvm_object_utils(block_seq)
  function new(string name = "block_seq");
    super.new(name);
  endfunction
endclass

// 2. An interrupt: before everything that is waiting, and without interruption.
class irq_seq extends base_seq;
  \`uvm_object_utils(irq_seq)
  function new(string name = "irq_seq");
    super.new(name);
  endfunction
endclass
`), ind(C('test', 'uvm_test', `  driver drv;
  uvm_sequencer #(item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  function int gap(int first, int n);      // 1 if first .. first + n - 1 stand next to each other
    foreach (drv.got[i]) if (drv.got[i] == first) begin
      for (int k = 0; k < n; k++) if (i + k >= drv.got.size() || drv.got[i + k] != first + k) return 0;
      return 1;
    end
    return 0;
  endfunction
  function int place(int id);
    foreach (drv.got[i]) if (drv.got[i] == id) return i;
    return -1;
  endfunction
  task run_phase(uvm_phase phase);
    base_seq a = base_seq::type_id::create("a"), b = base_seq::type_id::create("b");
    block_seq l = block_seq::type_id::create("l"), m = block_seq::type_id::create("m");
    irq_seq q = irq_seq::type_id::create("q");
    a.first = 100; a.n = 10;
    b.first = 200; b.n = 10;
    l.first = 300; l.n = 4;
    m.first = 500; m.n = 4;
    q.first = 400; q.n = 3;
    phase.raise_objection(this);
    fork
      a.start(sqr);
      b.start(sqr);
      begin #25; l.start(sqr); end
      begin #26; m.start(sqr); end
      begin #27; q.start(sqr); end
    join
    phase.drop_objection(this);
    expect_eq("all items arrive", drv.got.size(), 31);
    expect_eq("first block_seq in one piece", gap(300, 4), 1);
    expect_eq("second block_seq in one piece", gap(500, 4), 1);
    expect_eq("irq_seq in one piece", gap(400, 3), 1);
    expect_eq("the interrupt comes before the waiting block", int'(place(400) < place(500)), 1);
    expect_eq("a goes on afterwards", int'(place(109) > place(503)), 1);
    expect_eq("no UVM_ERROR, each lock was released", uvm_report_server::get_server().get_severity_count(UVM_ERROR), 0);
  endtask
`)), `    expect_eq("checks that ran", checks, 7);`);

V(227, `package sb_pkg;
  // Scoreboard for a network block.
  //   - outputs may come in any order
  //   - the block may drop packets, but it must then report it with drop(data)
  //   - an output is late if it comes more than LIMIT ns after its input
  //   - equal data can be on the way several times: take the OLDEST one
  class scoreboard #(int LIMIT = 100);
    int matched = 0, dropped = 0, late = 0, unexpected = 0;
    function void put(int data, int now);           // seen at the input
    endfunction
    function void out(int data, int now);           // seen at the output
    endfunction
    function void drop(int data);                   // the block reports a drop
    endfunction
    function int missing();                         // at the end: still open
      return 0;
    endfunction
  endclass
endpackage`, `module tb;
  import sb_pkg::*;
  scoreboard #(100) s;
  scoreboard #(20)  k;
  int sum;`, `  initial begin
    s = new; k = new;
    s.put(1, 0); s.put(2, 10); s.put(3, 20);
    s.out(3, 50); s.out(1, 60);
    expect_eq("any order", s.matched, 2);
    expect_eq("one still open", s.missing(), 1);
    s.out(2, 110);
    expect_eq("exactly at the limit is not late", s.late, 0);
    s.out(2, 120);
    expect_eq("twice at the output", s.unexpected, 1);
    s.put(7, 200); s.put(7, 290);
    s.out(7, 305);
    expect_eq("the oldest one counts: late", s.late, 1);
    s.out(7, 306);
    expect_eq("the younger one is in time", s.late, 1);
    expect_eq("late ones are matched too", s.matched, 5);
    s.put(9, 400); s.drop(9);
    expect_eq("reported drop", s.dropped, 1);
    s.out(9, 410);
    expect_eq("dropped and still delivered", s.unexpected, 2);
    s.drop(55);
    expect_eq("drop of something unknown", s.unexpected, 3);
    expect_eq("and it is not counted as dropped", s.dropped, 1);
    expect_eq("nothing open", s.missing(), 0);
    k.put(1, 0); k.out(1, 21);
    expect_eq("the limit is a parameter", k.late, 1);
    for (int i = 0; i < 500; i++) s.put(i % 10, 1000);
    for (int i = 0; i < 480; i++) s.out(i % 10, 1050);
    expect_eq("many equal values", s.missing(), 20);`, true);

V(228, `package ral_pkg;
  // What does a register model expect? One field, up to 32 bits.
  typedef enum {RW, RO, WO, W1C, W1S, RC} access_t;

  class field;
    access_t   access;
    bit [31:0] mirror, mask;
    function new(access_t access, bit [31:0] reset, bit [31:0] mask);
      this.access = access; this.mask = mask; mirror = reset & mask;
    endfunction
    // The mirror after a write on the bus. Bits outside of mask do not exist (always 0).
    // W1C: writing 1 clears the bit. W1S: writing 1 sets it.
    function void predict_write(bit [31:0] d);
      mirror = d;
    endfunction
    // The value that a read must return. WO reads as 0. RC is cleared by the read.
    function bit [31:0] predict_read();
      return mirror;
    endfunction
    // The hardware sets bits (for example an interrupt status).
    function void hw_set(bit [31:0] d);
    endfunction
  endclass
endpackage`, `module tb;
  import ral_pkg::*;
  field rw, ro, wo, w1c, w1s, rc;`, `  initial begin
    rw = new(RW, 32'h5, 32'hFF); ro = new(RO, 32'h12, 32'hFF); wo = new(WO, 32'h3, 32'hFF);
    w1c = new(W1C, 32'h0, 32'h0F); w1s = new(W1S, 32'h1, 32'h0F); rc = new(RC, 32'hFFF, 32'h0F);
    expect_eq("reset value", int'(rw.predict_read()), 5);
    expect_eq("reset value outside of the mask", int'(rc.mirror), 15);
    rw.predict_write(32'hFFF); expect_eq("RW: only bits in the mask", int'(rw.predict_read()), 'hFF);
    rw.predict_write(32'h0A);  expect_eq("RW: takes the new value", int'(rw.predict_read()), 'h0A);
    ro.predict_write(32'hFF);  expect_eq("RO: write has no effect", int'(ro.predict_read()), 'h12);
    wo.predict_write(32'h44);  expect_eq("WO: reads as 0", int'(wo.predict_read()), 0);
    expect_eq("WO: but the value is there", int'(wo.mirror), 'h44);
    w1c.hw_set(32'hFD);        expect_eq("the hardware sets bits in the mask", int'(w1c.predict_read()), 'hD);
    expect_eq("W1C: reading does not clear", int'(w1c.predict_read()), 'hD);
    w1c.predict_write(32'h4);  expect_eq("W1C: 1 clears", int'(w1c.predict_read()), 'h9);
    w1c.predict_write(32'h0);  expect_eq("W1C: 0 does nothing", int'(w1c.predict_read()), 'h9);
    w1s.predict_write(32'h14); expect_eq("W1S: 1 sets, in the mask", int'(w1s.predict_read()), 'h5);
    expect_eq("RC: first read", int'(rc.predict_read()), 15);
    expect_eq("RC: second read", int'(rc.predict_read()), 0);
    rc.hw_set(32'h2); rc.predict_write(32'hF);
    expect_eq("RC: write has no effect", int'(rc.predict_read()), 2);
    rw.hw_set(32'h1); expect_eq("hw_set only adds bits", int'(rw.predict_read()), 'h0B);`, true);

V(232, `// SPI controller, mode 0 (CPOL 0, CPHA 0), 8 bits, highest bit first.
//   - start = 1 while busy = 0: take tx, pull cs_n to 0
//   - sclk is 0 when idle, each half period lasts HALF clocks
//   - mosi changes with the falling edge of sclk (the first bit together with cs_n),
//     so it is stable at each rising edge
//   - miso is sampled at the rising edge of sclk
//   - after 8 bits: cs_n back to 1, rx valid, done = 1 for one clock, busy = 0
//   - sclk and cs_n come directly out of flip-flops
module spi_ctrl #(parameter int HALF = 2) (
  input  logic       clk, rst_n, start,
  input  logic [7:0] tx,
  output logic [7:0] rx,
  output logic       busy, done,
  output logic       sclk, cs_n, mosi,
  input  logic       miso
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, start = 0, busy, done, sclk, cs_n, mosi, miso;
  logic [7:0] tx = 0, rx, s_out = 0, s_in = 0, a, b;
  int edges = 0, nd = 0, stray = 0, t_last = 0, fast = 0;
  spi_ctrl #(2) dut (.*);
  always #5 clk = ~clk;
  // The device on the other side, mode 0
  assign miso = s_out[7];
  always @(posedge sclk) begin
    if (cs_n) stray++; else begin s_in = {s_in[6:0], mosi}; edges++; end
    if ($time - t_last < 40 && edges > 1) fast++;
    t_last = $time;
  end
  always @(negedge sclk) if (!cs_n) #1 s_out = {s_out[6:0], 1'b0};
  always @(negedge clk) if (done === 1) nd++;
  task go(input logic [7:0] x, input logic [7:0] y);
    @(negedge clk) tx = x; s_out = y; start = 1; edges = 0;
    @(negedge clk) start = 0; tx = ~x;              // tx may change now
    for (int i = 0; i < 100 && done !== 1; i++) @(negedge clk);
  endtask`, `  initial begin
    #12 expect_eq("idle: cs_n is 1", int'(cs_n), 1);
    expect_eq("idle: sclk is 0", int'(sclk), 0);
    @(negedge clk) rst_n = 1;
    repeat (5) @(negedge clk);
    go(8'h96, 8'h3C);
    expect_eq("8 clock edges", edges, 8);
    expect_eq("the device receives", int'(s_in), 'h96);
    expect_eq("rx", int'(rx), 'h3C);
    expect_eq("cs_n is back at 1", int'(cs_n), 1);
    expect_eq("not busy with done", int'(busy), 0);
    repeat (10) @(negedge clk);
    expect_eq("done for one clock", nd, 1);
    for (int i = 0; i < 30; i++) begin
      a = 8'($urandom); b = 8'($urandom);
      go(a, b);
      expect_eq("mosi", int'(s_in), int'(a));
      expect_eq("miso", int'(rx), int'(b));
    end
    @(negedge clk) tx = 8'hF0; s_out = 8'h0F; start = 1; edges = 0;
    repeat (12) @(negedge clk);                     // start stays 1: no effect while busy
    expect_eq("busy", int'(busy), 1);
    expect_eq("the transfer goes on", int'(edges >= 2), 1);
    start = 0; tx = 0;
    for (int i = 0; i < 100 && done !== 1; i++) @(negedge clk);
    expect_eq("start while busy is ignored", int'(s_in), 'hF0);
    expect_eq("no edge without cs_n", stray, 0);
    expect_eq("sclk period at least 4 clocks", fast, 0);`);

V(233, `// True LRU for a set with 4 ways, for use in a cache.
//   - use_en = 1: way use_way was used now
//   - lru: the way that has not been used for the longest time (combinational from the state)
//   - after reset: 0 is the oldest, then 1, 2, 3
// Popular solution: a matrix m of 4 x 4 bits, m[i][j] = 1 means i was used later than j.
module lru4 (
  input  logic       clk, rst_n, use_en,
  input  logic [1:0] use_way,
  output logic [1:0] lru
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, use_en = 0;
  logic [1:0] use_way = 0, lru;
  int age [0:3], old;
  lru4 dut (.*);
  always #5 clk = ~clk;
  task touch(input int w, input logic en);
    use_way = 2'(w); use_en = en;
    @(negedge clk);
    if (en) age[w] = $time;
    old = 0;
    for (int i = 1; i < 4; i++) if (age[i] < age[old]) old = i;
    expect_eq("oldest way", int'(lru), old);
  endtask`, `  initial begin
    for (int i = 0; i < 4; i++) age[i] = i - 10;
    #12 expect_eq("after reset", int'(lru), 0);
    @(negedge clk) rst_n = 1;
    touch(0, 1); touch(1, 1); touch(2, 1); touch(3, 1);
    touch(0, 1); touch(0, 1); touch(2, 1);
    touch(1, 0); touch(1, 0);
    for (int i = 0; i < 400; i++) touch($urandom_range(0, 3), $urandom_range(0, 3) != 0);
    for (int i = 0; i < 100; i++) touch(int'(lru), 1);`);
}
