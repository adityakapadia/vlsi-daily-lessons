// Simulator tasks for April (Days 67 to 91). Lesson text is in chapters-06.js and chapters-07.js.
const TASK6 = {};
{
const HEAD = '`timescale 1ns/1ps\n`include "uvm_macros.svh"\n';
// UVM task: the design is package my_pkg, the test class goes into tb_pkg, body runs at the end, in a final block
const U = (n, design, cls, body, pre = '', loc = '') => { TASK6[n] = {design: HEAD + design, sv: 'uvm', tb: `${HEAD}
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
endmodule`}; };
const NEW = '  function new(string name, uvm_component parent);\n    super.new(name, parent);\n  endfunction\n';
const C = (name, base, body) => `class ${name} extends ${base};\n  \`uvm_component_utils(${name})\n${NEW}${body}endclass\n`;
const ind = s => s.split('\n').map(l => l && '  ' + l).join('\n');
const P = body => `package my_pkg;\n  import uvm_pkg::*;\n\n${ind(body)}endpackage`;

U(67, P(C('driver', 'uvm_driver', '') + '\n' + C('monitor', 'uvm_monitor', '') + '\n' + C('scoreboard', 'uvm_scoreboard', '') + '\n' +
C('agent', 'uvm_agent', `  driver drv;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    // Add a monitor with the name "mon".
  endfunction
`) + '\n' + C('env', 'uvm_env', `  agent agt;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    agt = agent::type_id::create("agt", this);
    // Add a scoreboard with the name "sb".
  endfunction
`)), ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    e = env::type_id::create("e", this);
  endfunction
  function void end_of_elaboration_phase(uvm_phase phase);
    uvm_root r = uvm_root::get();
    r.print_topology();             // the map of your testbench
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #10 \`uvm_info("HELLO", "my first UVM test runs", UVM_LOW)
    phase.drop_objection(this);
  endtask
  function void report_phase(uvm_phase phase);
    expect_eq("end time in ns", int'($time), 10);
  endfunction
`)), `    look("uvm_test_top.e.agt.drv", "driver");
    look("uvm_test_top.e.agt.mon", "monitor");
    look("uvm_test_top.e.sb", "scoreboard");`, '', `  function void look(string path, string kind);
    uvm_component c = top.find(path);
    expect_eq({path, " exists"}, int'(c != null), 1);
    if (c != null) expect_eq({path, " is a ", kind}, int'(c.get_type_name() == kind), 1);
  endfunction
`);

U(68, P(`class bus_item extends uvm_object;
  rand bit [7:0] addr;
  rand bit [7:0] data;
  // 1. Register the class with the factory.
  // 2. Write the constructor of an object: only a name, with a default.
endclass

` + C('leaf', 'uvm_component', '') + '\n' + C('block', 'uvm_component', `  leaf a, b;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    a = leaf::type_id::create("a", this);
    b = leaf::type_id::create("a2", null);
    // 3. b must sit under this block, with the name "b".
  endfunction
`)), ind(C('test', 'uvm_test', `  block u;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    u = block::type_id::create("u", this);
  endfunction
`)), `    begin
      uvm_factory f = uvm_factory::get();
      uvm_object o = f.create_object_by_name("bus_item", "", "it");
      expect_eq("bus_item is registered", int'(o != null), 1);
      if (o != null) begin
        expect_eq("name of the object", int'(o.get_name() == "it"), 1);
        expect_eq("type name", int'(o.get_type_name() == "bus_item"), 1);
      end
      expect_eq("u.a exists", int'(top.find("uvm_test_top.u.a") != null), 1);
      expect_eq("u.b exists", int'(top.find("uvm_test_top.u.b") != null), 1);
      expect_eq("components at the top", top.get_num_children(), 1);
    end`);

U(69, P(`class item extends uvm_object;
  \`uvm_object_utils(item)
  function new(string name = "item");
    super.new(name);
  endfunction
  virtual function int length();
    return 1;
  endfunction
endclass

` + C('driver', 'uvm_component', `  int total = 0;
  virtual function string kind();
    return "good";
  endfunction
  task run_phase(uvm_phase phase);
    item it;
    repeat (4) begin
      it = new("it");               // the factory never sees this
      total += it.length();
    end
  endtask
`) + '\n' + C('env', 'uvm_env', `  driver d1, d2;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    d1 = new("d1", this);           // nor this
    d2 = new("d2", this);
  endfunction
`)), `  class long_item extends item;
    \`uvm_object_utils(long_item)
    function new(string name = "long_item");
      super.new(name);
    endfunction
    virtual function int length();
      return 10;
    endfunction
  endclass

${ind(C('bad_driver', 'driver', `  virtual function string kind();
    return "bad";
  endfunction
`))}
${ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    // every driver becomes a bad_driver, but only d2 gets long items
    driver::type_id::set_type_override(bad_driver::get_type());
    item::type_id::set_inst_override(long_item::get_type(), "e.d2.*", this);
    e = env::type_id::create("e", this);
  endfunction
  function void check_phase(uvm_phase phase);
    expect_eq("d1 replaced", int'(e.d1.kind() == "bad"), 1);
    expect_eq("d2 replaced", int'(e.d2.kind() == "bad"), 1);
    expect_eq("d1 total length", e.d1.total, 4);
    expect_eq("d2 total length", e.d2.total, 40);
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 4);`);

U(70, P(C('store', 'uvm_component', `  int words[$];
  int total = -1;
  // total must be the sum of all words. When is it known?
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    total = words.sum();
  endfunction
`) + '\n' + C('feeder', 'uvm_component', `  store st;                         // handle to the neighbour
  task run_phase(uvm_phase phase);
    if (st == null)
      \`uvm_error("NULL", "feeder has no store")
    else
      for (int i = 1; i <= 5; i++) #10 st.words.push_back(i * i);
  endtask
`) + '\n' + C('env', 'uvm_env', `  store  st;
  feeder fd;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    fd = feeder::type_id::create("fd", this);
    fd.st = st;
    st = store::type_id::create("st", this);
  endfunction
`)), ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    e = env::type_id::create("e", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #100 phase.drop_objection(this);
  endtask
  function void report_phase(uvm_phase phase);
    expect_eq("feeder has the store", int'(e.fd.st != null && e.fd.st == e.st), 1);
    expect_eq("words", e.st.words.size(), 5);
    expect_eq("total in report_phase", e.st.total, 55);
  endfunction
`)), `    expect_eq("checks that ran", checks, 3);`);

U(71, P(C('cmp', 'uvm_component', `  // Mismatch: an error with ID "CMP" and both values in the text.
  // Match: an info with ID "CMP" that shows up only at verbosity UVM_HIGH.
  function void compare_words(int got, int want);
    if (got !== want)
      $display("mismatch");
    else
      \`uvm_info("CMP", "match", UVM_NONE)
  endfunction
`)), `  class catcher extends uvm_report_catcher;
    int good = 0;                   // error texts that show both values
    function new(string name = "catcher");
      super.new(name);
    endfunction
    function bit has(string s, string part);
      for (int i = 0; i + part.len() <= s.len(); i++)
        if (s.substr(i, i + part.len() - 1) == part) return 1;
      return 0;
    endfunction
    virtual function action_e catch();
      if (get_severity() == UVM_ERROR && has(get_message(), "77") && has(get_message(), "78")) good++;
      return THROW;
    endfunction
  endclass

${ind(C('test', 'uvm_test', `  cmp c;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    c = cmp::type_id::create("c", this);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_report_server s = uvm_report_server::get_server();
    catcher k = new("k");
    uvm_report_cb::add(null, k);
    for (int i = 0; i < 20; i++) c.compare_words(i, i);
    expect_eq("CMP messages at UVM_MEDIUM", s.get_id_count("CMP"), 0);
    repeat (3) c.compare_words(77, 78);
    expect_eq("errors", s.get_severity_count(UVM_ERROR), 3);
    expect_eq("errors with both values", k.good, 3);
    c.set_report_verbosity_level(UVM_HIGH);
    repeat (4) c.compare_words(5, 5);
    expect_eq("CMP messages at UVM_HIGH", s.get_id_count("CMP"), 7);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 4);`);

U(72, `interface bus_if;
  logic [7:0] data = 0;
endinterface

` + P(C('driver', 'uvm_component', `  virtual bus_if vif;
  int gap = 5;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    // 1. Get "vif". If it is missing: \`uvm_warning with ID "NOVIF".
    // 2. Get "gap". If it is missing, gap stays 5.
    void'(uvm_config_db#(int)::get(null, "", "gap", gap));
  endfunction
  task run_phase(uvm_phase phase);
    if (vif != null)
      for (int i = 1; i <= 3; i++) #(gap) vif.data += 8'(i);
  endtask
`)), ind(C('test', 'uvm_test', `  driver a, b, c;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(int)::set(this, "a", "gap", 3);
    uvm_config_db#(int)::set(this, "c", "gap", 9);
    a = driver::type_id::create("a", this);
    b = driver::type_id::create("b", this);
    c = driver::type_id::create("c", this);   // nobody gives c a vif
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #50 phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    uvm_report_server s = uvm_report_server::get_server();
    expect_eq("gap of a", a.gap, 3);
    expect_eq("gap of b", b.gap, 5);
    expect_eq("gap of c", c.gap, 9);
    expect_eq("NOVIF messages", s.get_id_count("NOVIF"), 1);
  endfunction
`)), `    expect_eq("data on bus a", int'(ia.data), 6);
    expect_eq("data on bus b", int'(ib.data), 6);
    expect_eq("checks that ran", checks, 6);`, `    uvm_config_db#(virtual bus_if)::set(null, "uvm_test_top.a", "vif", ia);
    uvm_config_db#(virtual bus_if)::set(null, "uvm_test_top.b", "vif", ib);
`, `  bus_if ia();
  bus_if ib();
`);

U(73, P(C('producer', 'uvm_component', `  uvm_blocking_put_port #(int) put_p;
  time done_at = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    put_p = new("put_p", this);
  endfunction
  task run_phase(uvm_phase phase);
    for (int i = 0; i < 10; i++) put_p.put(100 + i);
    done_at = $time;
  endtask
`) + '\n' + C('consumer', 'uvm_component', `  uvm_blocking_get_port #(int) get_p;
  int got[$];
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    get_p = new("get_p", this);
  endfunction
  task run_phase(uvm_phase phase);
    // 1. Forever: get one value, store it in got, then work for #10.
  endtask
`) + '\n' + C('env', 'uvm_env', `  producer p;
  consumer c;
  uvm_tlm_fifo #(int) q;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    p = producer::type_id::create("p", this);
    c = consumer::type_id::create("c", this);
    q = new("q", this, 2);          // room for 2 values
  endfunction
  // 2. Connect producer, fifo and consumer in the right phase.
`)), ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    e = env::type_id::create("e", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #500 phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("values received", e.c.got.size(), 10);
    foreach (e.c.got[i]) expect_eq("value", e.c.got[i], 100 + i);
    // 1 value with the consumer and 2 in the fifo: the last put waits until 70 ns
    expect_eq("producer done at ns", int'(e.p.done_at / 1ns), 70);
  endfunction
`)), `    expect_eq("checks that ran", checks, 12);`);

U(74, P(`class item extends uvm_object;
  \`uvm_object_utils(item)
  int data;
  function new(string name = "item");
    super.new(name);
  endfunction
endclass

` + C('monitor', 'uvm_monitor', `  uvm_analysis_port #(item) ap;
  item it;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    it = item::type_id::create("it");
  endfunction
  function void seen(int data);     // called for each word on the bus
    it.data = data;
    ap.write(it);
  endfunction
`) + '\n' + C('scoreboard', 'uvm_subscriber #(item)', `  item q[$];
  function void write(item t);
    q.push_back(t);                 // looked at later
  endfunction
`) + '\n' + C('counter', 'uvm_subscriber #(item)', `  int n = 0;
  function void write(item t);
    n++;
  endfunction
`) + '\n' + C('env', 'uvm_env', `  monitor    mon;
  scoreboard sb;
  counter    cnt;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    mon = monitor::type_id::create("mon", this);
    sb  = scoreboard::type_id::create("sb", this);
    cnt = counter::type_id::create("cnt", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    super.connect_phase(phase);
    mon.ap.connect(sb.analysis_export);
  endfunction
`)), ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    e = env::type_id::create("e", this);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    for (int i = 0; i < 8; i++) #10 e.mon.seen(i * 7);
    phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("items in the scoreboard", e.sb.q.size(), 8);
    foreach (e.sb.q[i]) expect_eq("data of item", e.sb.q[i].data, i * 7);
    expect_eq("items counted", e.cnt.n, 8);
  endfunction
`)), `    expect_eq("checks that ran", checks, 10);`);

U(75, P(C('sender', 'uvm_component', `  uvm_blocking_put_port #(int) out;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    out = new("out", this);
  endfunction
  // Sends 6 values. The receiver needs up to 30 ns more after the last one.
  // Keep the run phase alive exactly that long: objection and drain time.
  task run_phase(uvm_phase phase);
    for (int i = 0; i < 6; i++) begin
      #10;
      phase.raise_objection(this);
      out.put(i);
      phase.drop_objection(this);
    end
  endtask
`)), `${ind(C('receiver', 'uvm_component', `  uvm_blocking_put_imp #(int, receiver) in_p;
  int done = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    in_p = new("in_p", this);
  endfunction
  task put(int v);
    fork
      #30 done++;                   // finished 30 ns after arrival
    join_none
  endtask
`))}
${ind(C('test', 'uvm_test', `  sender   s;
  receiver r;
  time     t_end = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    s = sender::type_id::create("s", this);
    r = receiver::type_id::create("r", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    s.out.connect(r.in_p);
  endfunction
  function void extract_phase(uvm_phase phase);
    t_end = $time;
  endfunction
  function void check_phase(uvm_phase phase);
    expect_eq("values finished", r.done, 6);
    expect_eq("run phase ends between 90 and 100 ns", int'(t_end >= 90ns && t_end <= 100ns), 1);
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 2);`);

U(76, P(`class header extends uvm_object;
  \`uvm_object_utils(header)
  bit [7:0] id;
  function new(string name = "header");
    super.new(name);
  endfunction
  function void do_copy(uvm_object rhs);
    header r;
    if (!$cast(r, rhs)) \`uvm_fatal("COPY", "not a header")
    super.do_copy(rhs);
    id = r.id;
  endfunction
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    header r;
    if (!$cast(r, rhs)) return 0;
    return super.do_compare(rhs, comparer) && id == r.id;
  endfunction
endclass

class packet extends uvm_object;
  \`uvm_object_utils(packet)
  bit [7:0] addr;
  bit [7:0] data[];
  header    h;
  function new(string name = "packet");
    super.new(name);
    h = header::type_id::create("h");
  endfunction

  function void do_copy(uvm_object rhs);
    packet r;
    if (!$cast(r, rhs)) \`uvm_fatal("COPY", "not a packet")
    super.do_copy(rhs);
    addr = r.addr;
    h = r.h;
    // 1. Two things are wrong or missing here.
  endfunction

  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    packet r;
    if (!$cast(r, rhs)) return 0;
    return super.do_compare(rhs, comparer) && addr == r.addr;
    // 2. data and h.id must match too.
  endfunction

  function string convert2string();
    return "packet";                // 3. for example: addr=1f id=3 len=4
  endfunction
endclass
`), ind(C('test', 'uvm_test', `  function packet make(int n);
    packet p = packet::type_id::create("p");
    p.addr = 8'(16 + n);
    p.h.id = 8'(n);
    p.data = new[n];
    foreach (p.data[i]) p.data[i] = 8'(i * 3);
    return p;
  endfunction
  task run_phase(uvm_phase phase);
    for (int n = 1; n <= 5; n++) begin
      packet a = make(n), b = packet::type_id::create("b");
      b.copy(a);
      expect_eq("copy equals original", int'(b.compare(a)), 1);
      expect_eq("length of the copy", b.data.size(), n);
      expect_eq("text", int'(b.convert2string() == $sformatf("addr=%0h id=%0d len=%0d", 16 + n, n, n)), 1);
      b.h.id = 99;
      expect_eq("original header untouched", int'(a.h.id), n);
      expect_eq("different id is found", int'(b.compare(a)), 0);
      b.copy(a);
      if (b.data.size() == n) b.data[n - 1] ^= 1;
      expect_eq("different data is found", int'(b.compare(a)), 0);
    end
  endtask
`)), `    expect_eq("checks that ran", checks, 30);`);

/* ===== Interview weeks ===== */
const TB = (head, body) => `\`timescale 1ns/1ps\n${head}\n  int checks = 0, errors = 0;\n  function void expect_eq(string what, int got, int want);\n    checks++;\n    if (got != want) begin\n      errors++;\n      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);\n    end\n  endfunction\n${body}\n    ${RES}\n    $finish;\n  end\nendmodule`;
const T = (n, design, head, body, sv = true) => { TASK6[n] = {design, tb: TB(head, body), sv}; };

T(77, `// A number arrives bit by bit, most significant bit first.
// div3 = 1 when the number received so far can be divided by 3.
// After reset the number is 0, so div3 = 1. Moore output.
module div3_fsm (
  input  wire clk, rst_n, vld, din,
  output wire div3
);
  // Which three states do you need?
  assign div3 = 1'b0;
endmodule`, `module tb;
  reg clk = 0, rst_n = 0, vld = 0, din = 0;
  wire div3;
  int value = 0;
  div3_fsm dut (.clk(clk), .rst_n(rst_n), .vld(vld), .din(din), .div3(div3));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (int k = 0; k < 40; k++) begin
      for (int i = 0; i < 20; i++) begin
        expect_eq("div3", div3, (value % 3 == 0) ? 1 : 0);
        vld = ($random & 3) != 0;
        din = $random;
        @(negedge clk);
        if (vld) value = 2 * value + din;
      end
      vld = 0;                       // new number after a reset
      rst_n = 0;
      @(negedge clk);
      rst_n = 1;
      value = 0;
    end`, false);

T(83, `package puzzle_pkg;
  class puzzle;
    rand bit [7:0]  a[6];
    rand bit [15:0] m;
    rand bit [3:0]  x, y;
    // 1. a is strictly ascending, and every value is a multiple of 3
    // 2. m has exactly 4 ones, and no two of them are neighbours
    // 3. x and y differ by exactly 5, in either direction
    constraint c_a { foreach (a[i]) a[i] % 3 == 0; }
  endclass
endpackage`, `module tb;
  import puzzle_pkg::*;
  puzzle p = new;
  int up = 0, down = 0;
  bit seen[int];
  logic asc, mul;`, `  initial begin
    for (int i = 0; i < 60; i++) begin
      expect_eq("randomize", p.randomize(), 1);
      asc = 1;
      mul = 1;
      for (int k = 0; k < 6; k++) begin
        if (p.a[k] % 3 != 0) mul = 0;
        if (k > 0 && p.a[k] <= p.a[k-1]) asc = 0;
      end
      expect_eq("a ascending", int'(asc), 1);
      expect_eq("a multiples of 3", int'(mul), 1);
      expect_eq("ones in m", $countones(p.m), 4);
      expect_eq("neighbours in m", int'((p.m & (p.m << 1)) != 0), 0);
      expect_eq("x and y", int'(int'(p.x) - int'(p.y) == 5 || int'(p.y) - int'(p.x) == 5), 1);
      if (p.x > p.y) up++; else down++;
      seen[int'(p.m)] = 1;
    end
    expect_eq("both directions occur", int'(up > 0 && down > 0), 1);
    expect_eq("many different m", int'(seen.num() > 15), 1);`);

T(84, `module arb_check (
  input  logic       clk, rst_n,
  input  logic [3:0] req, gnt,
  output int         f1, f2, f3, f4    // failures of each rule
);
  initial begin f1 = 0; f2 = 0; f3 = 0; f4 = 0; end
  // 1. At most one gnt bit is 1.
  // 2. A gnt bit is 1 only where req is 1, in the same clock.
  // 3. A request that is not granted is still there on the next clock.
  // 4. A request is granted at the latest 4 clocks after it rises.
  //    (rises at clock n: gnt at clock n, n+1, ... or n+4)
  //    A request that is given up earlier counts under rule 3 only.
endmodule`, `module tb;
  logic clk = 0, rst_n = 0;
  logic [3:0] req = 0, gnt = 0;
  int f1, f2, f3, f4;
  arb_check dut (.*);
  always #5 clk = ~clk;
  int o1, o2, o3, o4;
  // drive one clock
  task d(logic [3:0] r, logic [3:0] g);
    req = r;
    gnt = g;
    @(negedge clk);
  endtask
  // which rules failed since the last call? One bit for each rule.
  task look(string what, int want);
    int m;
    d(0, 0);
    d(0, 0);
    m = int'(f1 > o1) | (int'(f2 > o2) << 1) | (int'(f3 > o3) << 2) | (int'(f4 > o4) << 3);
    expect_eq(what, m, want);
    o1 = f1; o2 = f2; o3 = f3; o4 = f4;
  endtask`, `  initial begin
    d(4'b0000, 4'b0011);                 // in reset nothing counts
    d(4'b0000, 4'b0000);
    rst_n = 1;
    o1 = 0; o2 = 0; o3 = 0; o4 = 0;
    d(0, 0);
    for (int i = 0; i < 4; i++) begin
      logic [3:0] b = 4'(1 << i), n = 4'(1 << ((i + 1) % 4));
      d(b, b);                                       look("grant at once", 0);
      d(b, b); repeat (5) d(b, 0); d(b, b);          look("grant at once, req stays", 0);
      d(b, 0); d(b, 0); d(b, 0); d(b, 0); d(b, b);   look("grant after 4 clocks", 0);
      d(b | n, b); d(n, n);                          look("two requests", 0);
      d(b | n, b | n);                               look("two grants", 1);
      d(b, n | b);                                   look("two grants, one without request", 3);
      d(0, b);                                       look("grant without request", 2);
      d(b, 0); d(b, 0);                              look("request given up", 4);
      repeat (5) d(b, 0); d(b, b);                   look("grant after 5 clocks", 8);
    end`);

U(91, P(`class item extends uvm_object;
  \`uvm_object_utils(item)
  int data;
  function new(string name = "item");
    super.new(name);
  endfunction
endclass

` + C('source', 'uvm_component', `  uvm_analysis_port #(item) ap;
  int n = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    void'(uvm_config_db#(int)::get(this, "", "count", n));
  endfunction
  task run_phase(uvm_phase phase);
    item it = item::type_id::create("it");
    phase.raise_objection(this);
    for (int i = 0; i < n; i++) begin
      it.data = i;
      #10 ap.write(it);
    end
  endtask
`) + '\n' + C('checker_c', 'uvm_subscriber #(item)', `  item q[$];
  virtual function void write(item t);
    q.push_back(t);
  endfunction
`) + '\n' + C('env', 'uvm_env', `  source    src;
  checker_c chk;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    src = source::type_id::create("src", this);
    chk = new("chk", this);
    uvm_config_db#(int)::set(this, "source", "count", 6);
  endfunction
  function void connect_phase(uvm_phase phase);
    src.ap.connect(chk.analysis_export);
  endfunction
`)), `${ind(C('strict', 'checker_c', `  int big = 0;
  virtual function void write(item t);
    super.write(t);
    if (t.data > 3) big++;
  endfunction
`))}
${ind(C('test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    checker_c::type_id::set_type_override(strict::get_type());
    e = env::type_id::create("e", this);
  endfunction
  function void check_phase(uvm_phase phase);
    strict s;
    expect_eq("the override works", int'($cast(s, e.chk)), 1);
    if (s != null) expect_eq("big values", s.big, 2);
    expect_eq("items", e.chk.q.size(), 6);
    foreach (e.chk.q[i]) expect_eq("data of item", e.chk.q[i].data, i);
    expect_eq("end time in ns", int'($time), 60);
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 10);`);
}
