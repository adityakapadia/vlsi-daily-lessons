// Simulator tasks for May (Days 94 to 103). Lesson text is in chapters-08.js.
const TASK8 = {};
{
const U = (n, ...x) => { TASK8[n] = uvmTask(...x); }, C = UC, P = UP;
const O = (name, base, body, reg = name) => `class ${name} extends ${base};\n  \`uvm_object_utils(${reg})\n${body}endclass\n`;
const NO = name => `  function new(string name = "${name}");\n    super.new(name);\n  endfunction\n`;
const ITEM = O('item', 'uvm_sequence_item', `  rand bit [7:0] data;\n  rand int       gap;\n  constraint c_gap { gap inside {[0:3]}; }\n${NO('item')}`);

U(94, P(O('fifo_item', 'uvm_sequence_item', `  rand bit       wr, rd;
  rand bit [7:0] data;
  rand int       gap;          // idle clocks before this item
  bit [7:0]      dout;         // filled in by the monitor, not random
  int            wr_pct = 50;  // how many percent of the items write
  // 1. Never idle: wr or rd (or both) is 1.
  // 2. gap is 0 to 3.
  // 3. wr is 1 in wr_pct percent of the items.
${NO('fifo_item')}
  function string convert2string();
    return $sformatf("wr=%0d rd=%0d data=%0h gap=%0d", wr, rd, data, gap);
  endfunction
  // 4. Two items are equal when wr and rd are equal, and data is equal
  //    if it is a write. gap and dout do not matter.
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    return super.do_compare(rhs, comparer);
  endfunction
`)), ind(C('test', 'uvm_test', `  function int count(int pct);
    fifo_item it = fifo_item::type_id::create("it");
    int n = 0;
    it.wr_pct = pct;
    for (int i = 0; i < 200; i++) begin
      if (!it.randomize()) return -1;
      if (!it.wr && !it.rd) return -2;
      if (it.gap < 0 || it.gap > 3) return -3;
      n += int'(it.wr);
    end
    return n;
  endfunction
  function bit same(bit w1, bit r1, bit [7:0] d1, int g1, bit w2, bit r2, bit [7:0] d2, int g2);
    fifo_item a = fifo_item::type_id::create("a"), b = fifo_item::type_id::create("b");
    a.wr = w1; a.rd = r1; a.data = d1; a.gap = g1; a.dout = 1;
    b.wr = w2; b.rd = r2; b.data = d2; b.gap = g2; b.dout = 2;
    return a.compare(b);
  endfunction
  task run_phase(uvm_phase phase);
    int lo = count(20), hi = count(80);
    expect_eq("legal items at 20 percent", int'(lo >= 0), 1);
    expect_eq("legal items at 80 percent", int'(hi >= 0), 1);
    expect_eq("about 20 percent writes", int'(lo > 15 && lo < 70), 1);
    expect_eq("about 80 percent writes", int'(hi > 130 && hi < 185), 1);
    expect_eq("equal writes, other gap", int'(same(1, 0, 5, 0, 1, 0, 5, 3)), 1);
    expect_eq("writes with other data", int'(same(1, 0, 5, 0, 1, 0, 6, 0)), 0);
    expect_eq("reads, data does not matter", int'(same(0, 1, 5, 0, 0, 1, 6, 0)), 1);
    expect_eq("read against write", int'(same(0, 1, 5, 0, 1, 0, 5, 0)), 0);
    expect_eq("rd differs", int'(same(1, 1, 5, 0, 1, 0, 5, 0)), 0);
  endtask
`)), `    expect_eq("checks that ran", checks, 9);`);

/* a driver that only writes down what it gets */
const LOGDRV = C('driver', 'uvm_driver #(item)', `  int got[$];
  time at[$];
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      #10;
      got.push_back(int'(req.data));
      at.push_back($time);
      seq_item_port.item_done();
    end
  endtask
`);

U(95, P(ITEM + '\n' + LOGDRV + '\n' + C('agent', 'uvm_agent', `  driver drv;
  // 1. A sequencer for items, with the name "sqr".
  uvm_sequencer #(item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
  endfunction
  // 2. Connect the driver to the sequencer.
  // 3. The sequencer must respect priorities:
  //    set_arbitration(UVM_SEQ_ARB_STRICT_FIFO) in the same phase.
`)), `${ind(O('some_items', 'uvm_sequence #(item)', `  int base = 0;
${NO('some_items')}  task body();
    for (int i = 0; i < 3; i++) begin
      req = item::type_id::create("req");
      start_item(req);
      req.data = 8'(base + i);
      finish_item(req);
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  agent a;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    a = agent::type_id::create("a", this);
  endfunction
  task run_phase(uvm_phase phase);
    some_items lo = some_items::type_id::create("lo"), hi = some_items::type_id::create("hi"), one = some_items::type_id::create("one");
    lo.base = 10;
    hi.base = 20;
    one.base = 30;
    phase.raise_objection(this);
    if (a.sqr == null) \`uvm_error("SQR", "the agent has no sequencer")
    else begin
      one.start(a.sqr);
      fork
        lo.start(a.sqr, null, 100);
        #1 hi.start(a.sqr, null, 500);     // comes later, but is urgent
      join
    end
    phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    int want[9] = '{30, 31, 32, 10, 20, 21, 22, 11, 12};
    expect_eq("items at the driver", a.drv.got.size(), 9);
    foreach (a.drv.got[i]) if (i < 9) expect_eq("item", a.drv.got[i], want[i]);
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 10);`);

const BUS = `interface bus_if (input logic clk);
  logic       valid = 0;
  logic       ready = 0;
  logic [7:0] data  = 0;
endinterface

`;
U(96, BUS + P(ITEM + '\n' + C('driver', 'uvm_driver #(item)', `  virtual bus_if vif;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual bus_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  // For each item:
  //   wait req.gap clocks with valid = 0,
  //   then show valid and data until a clock edge with ready = 1.
  // Without a gap, the next item follows in the very next clock.
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      vif.valid <= 1;
      vif.data  <= req.data;
      @(posedge vif.clk);
      seq_item_port.item_done();
    end
  endtask
`)), `${ind(O('items', 'uvm_sequence #(item)', `${NO('items')}  task body();
    for (int i = 0; i < 24; i++) begin
      req = item::type_id::create("req");
      start_item(req);
      req.data = 8'(3 * i + 1);
      req.gap  = i % 4;
      finish_item(req);
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  driver drv;
  uvm_sequencer #(item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    items s = items::type_id::create("s");
    phase.raise_objection(this);
    s.start(sqr);
    #100 phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("words taken", got.size(), 24);
    foreach (got[i]) if (i < 24) expect_eq("word", got[i], 3 * i + 1);
    expect_eq("valid or data changed while ready = 0", unstable, 0);
    expect_eq("idle clocks between first and last word", idle, 36);`, `    uvm_config_db#(virtual bus_if)::set(null, "uvm_test_top.drv", "vif", bif);
`, `  logic clk = 0;
  always #5 clk = ~clk;
  bus_if bif (clk);
  int got[$];
  int unstable = 0, idle = 0, idle_now = 0;
  logic       pv = 0, pr = 0;
  logic [7:0] pd = 0;
  always @(posedge clk) begin
    bif.ready <= ($urandom_range(2, 0) != 0);
    if (pv && !pr && !(bif.valid && bif.data == pd)) unstable++;
    if (!bif.valid && got.size() > 0) idle_now++;
    if (bif.valid && bif.ready) begin
      got.push_back(int'(bif.data));
      idle += idle_now;
      idle_now = 0;
    end
    pv = bif.valid; pr = bif.ready; pd = bif.data;
  end
`);

U(97, BUS + P(O('item', 'uvm_sequence_item', `  bit [7:0] data;
  int       waits;             // clocks in which valid waited for ready
${NO('item')}`) + '\n' + C('monitor', 'uvm_monitor', `  virtual bus_if vif;
  uvm_analysis_port #(item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    if (!uvm_config_db#(virtual bus_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  // One item for each transfer: valid and ready are both 1 at the clock edge.
  task run_phase(uvm_phase phase);
    item it = item::type_id::create("it");
    forever begin
      @(posedge vif.clk);
      if (vif.valid) begin
        it.data = vif.data;
        ap.write(it);
      end
    end
  endtask
`)), `${ind(C('store', 'uvm_subscriber #(item)', `  item q[$];
  function void write(item t);
    q.push_back(t);
  endfunction
`))}
${ind(C('test', 'uvm_test', `  monitor mon;
  store   st;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    mon = monitor::type_id::create("mon", this);
    st  = store::type_id::create("st", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    mon.ap.connect(st.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #2000 phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("transfers seen", st.q.size(), 16);
    foreach (st.q[i]) if (i < 16) begin
      expect_eq("data", int'(st.q[i].data), 7 * i);
      expect_eq("waits", st.q[i].waits, i % 3);
    end
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 33);`, `    uvm_config_db#(virtual bus_if)::set(null, "uvm_test_top.mon", "vif", bif);
`, `  logic clk = 0;
  always #5 clk = ~clk;
  bus_if bif (clk);
  initial begin
    repeat (3) @(posedge clk);
    for (int i = 0; i < 16; i++) begin
      bif.valid <= 1;
      bif.data  <= 8'(7 * i);
      bif.ready <= (i % 3 == 0);
      for (int k = 1; k <= i % 3; k++) begin
        @(posedge clk);
        bif.ready <= (k == i % 3);
      end
      @(posedge clk);
      if (i % 4 == 1) begin              // pause, ready may stay 1
        bif.valid <= 0;
        bif.data  <= 8'hFF;
        repeat (2) @(posedge clk);
      end
    end
    bif.valid <= 0;
  end
`);

U(98, P(ITEM + '\n' + C('driver', 'uvm_driver #(item)', '') + '\n' + C('monitor', 'uvm_monitor', `  uvm_analysis_port #(item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
  endfunction
  function void seen(int data);
    item it = item::type_id::create("it");
    it.data = 8'(data);
    ap.write(it);
  endfunction
`) + '\n' + C('agent', 'uvm_agent', `  driver  drv;
  monitor mon;
  uvm_sequencer #(item) sqr;
  uvm_analysis_port #(item) ap;      // the monitor's items leave here
  // An active agent has drv, sqr and mon. A passive one has only mon.
  // Both must send the items of mon out through ap.
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);         // reads is_active from the config_db
    ap  = new("ap", this);
    mon = monitor::type_id::create("mon", this);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    super.connect_phase(phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
`)), `${ind(C('store', 'uvm_subscriber #(item)', `  int sum = 0;
  function void write(item t);
    sum += int'(t.data);
  endfunction
`))}
${ind(C('test', 'uvm_test', `  agent tx, rx;
  store st;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    uvm_config_db#(uvm_active_passive_enum)::set(this, "rx", "is_active", UVM_PASSIVE);
    tx = agent::type_id::create("tx", this);
    rx = agent::type_id::create("rx", this);
    st = store::type_id::create("st", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    tx.ap.connect(st.analysis_export);
    rx.ap.connect(st.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    tx.mon.seen(3);
    rx.mon.seen(40);
    expect_eq("both agents deliver items", st.sum, 43);
    expect_eq("tx has a driver", int'(tx.drv != null), 1);
    expect_eq("tx has a sequencer", int'(tx.sqr != null), 1);
    expect_eq("tx: driver is connected", int'(tx.drv != null && tx.drv.seq_item_port.size() == 1), 1);
    expect_eq("rx has no driver", int'(rx.drv == null), 1);
    expect_eq("rx has no sequencer", int'(rx.sqr == null), 1);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 6);`);

U(99, P(O('item', 'uvm_sequence_item', `  rand bit       wr;
  rand bit [7:0] data;
${NO('item')}`) + '\n' + O('burst', 'uvm_sequence #(item)', `  rand int  n;                 // number of items
  bit       wr;
  bit [7:0] first;             // data of the first item, then + 1 for each
  constraint c_n { n inside {[1:8]}; }
${NO('burst')}  // 1. Send n items: wr as given, data = first, first + 1, ...
  task body();
  endtask
`) + '\n' + O('fill_drain', 'uvm_sequence #(item)', `${NO('fill_drain')}  // 2. First a burst of 4 writes with data 16, 17, 18, 19,
  //    then a burst of 4 reads with data 0, 1, 2, 3.
  //    Use the class burst twice, on the same sequencer.
  task body();
  endtask
`)), `${ind(C('driver', 'uvm_driver #(item)', `  int got[$];
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      #10 got.push_back(256 * int'(req.wr) + int'(req.data));
      seq_item_port.item_done();
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  driver drv;
  uvm_sequencer #(item) sqr;
  int sent;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    fill_drain f = fill_drain::type_id::create("f");
    burst b = burst::type_id::create("b");
    phase.raise_objection(this);
    f.start(sqr);
    void'(b.randomize());
    b.wr = 1;
    b.first = 100;
    sent = b.n;
    b.start(sqr);
    phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("number of items", drv.got.size(), 8 + sent);
    for (int i = 0; i < 8; i++)
      expect_eq("item of fill_drain", (i < drv.got.size()) ? drv.got[i] : -1, (i < 4) ? 256 + 16 + i : i - 4);
    expect_eq("last item of the random burst", (drv.got.size() > 0) ? drv.got[$] : -1, 256 + 99 + sent);
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 10);`);

U(100, P(ITEM + '\n' + LOGDRV + '\n' + O('some_items', 'uvm_sequence #(item)', `  int base = 0;
  int n = 1;
${NO('some_items')}  task body();
    for (int i = 0; i < n; i++) begin
      req = item::type_id::create("req");
      start_item(req);
      req.data = 8'(base + i);
      finish_item(req);
    end
  endtask
`) + '\n' + O('vseq', 'uvm_sequence', `  uvm_sequencer #(item) wr_sqr, rd_sqr;    // set by the test
${NO('vseq')}  // Every item takes 10 ns in the driver.
  // 1. init: 2 items from base 0 on wr_sqr, nothing else runs
  // 2. together: wr_s with 5 items from base 10 on wr_sqr,
  //              rd_s with 3 items from base 20 on rd_sqr
  // 3. when both are finished: last with 1 item, base 30, on rd_sqr
  task body();
    some_items init = some_items::type_id::create("init");
    some_items wr_s = some_items::type_id::create("wr_s");
    some_items rd_s = some_items::type_id::create("rd_s");
    some_items last = some_items::type_id::create("last");
    init.n = 2;
    wr_s.n = 5;  wr_s.base = 10;
    rd_s.n = 3;  rd_s.base = 20;
    last.base = 30;
    init.start(wr_sqr);
    wr_s.start(wr_sqr);
    rd_s.start(rd_sqr);
  endtask
`)), ind(C('test', 'uvm_test', `  driver wd, rd;
  uvm_sequencer #(item) ws, rs;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    wd = driver::type_id::create("wd", this);
    rd = driver::type_id::create("rd", this);
    ws = new("ws", this);
    rs = new("rs", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    wd.seq_item_port.connect(ws.seq_item_export);
    rd.seq_item_port.connect(rs.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    vseq v = vseq::type_id::create("v");
    v.wr_sqr = ws;
    v.rd_sqr = rs;
    phase.raise_objection(this);
    v.start(null);
    expect_eq("end of the virtual sequence in ns", int'($time / 1ns), 80);
    phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("write items", wd.got.size(), 7);
    expect_eq("read items", rd.got.size(), 4);
    expect_eq("first read item done at ns", (rd.at.size() > 0) ? int'(rd.at[0] / 1ns) : -1, 30);
    expect_eq("last write item done at ns", (wd.at.size() > 0) ? int'(wd.at[$] / 1ns) : -1, 70);
    expect_eq("last read item", (rd.got.size() > 0) ? rd.got[$] : -1, 30);
    expect_eq("last read item done at ns", (rd.at.size() > 0) ? int'(rd.at[$] / 1ns) : -1, 80);
  endfunction
`)), `    expect_eq("checks that ran", checks, 7);`);

U(101, `package my_pkg;
  import uvm_pkg::*;
  \`uvm_analysis_imp_decl(_in)
  \`uvm_analysis_imp_decl(_out)

${ind(O('item', 'uvm_sequence_item', `  bit [7:0] data;\n${NO('item')}`) + '\n' + C('scoreboard', 'uvm_scoreboard', `  uvm_analysis_imp_in  #(item, scoreboard) in_i;
  uvm_analysis_imp_out #(item, scoreboard) out_i;
  item expected[$];
  int  hits = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    in_i  = new("in_i", this);
    out_i = new("out_i", this);
  endfunction
  function void write_in(item t);
    expected.push_back(t);
  endfunction
  // Compare with the oldest expected item. \`uvm_error with ID:
  //   "SB_DATA"   wrong data
  //   "SB_EXTRA"  an output although nothing is expected
  function void write_out(item t);
    item e = expected.pop_front();
    hits++;
  endfunction
  // "SB_LOST": one error if items are still expected at the end
`))}endpackage`, ind(C('test', 'uvm_test', `  scoreboard ok, bad, extra, lost;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ok    = scoreboard::type_id::create("ok", this);
    bad   = scoreboard::type_id::create("bad", this);
    extra = scoreboard::type_id::create("extra", this);
    lost  = scoreboard::type_id::create("lost", this);
  endfunction
  function item mk(int d);
    item t = item::type_id::create("t");
    t.data = 8'(d);
    return t;
  endfunction
  task run_phase(uvm_phase phase);
    for (int i = 0; i < 6; i++) begin
      ok.write_in(mk(i));
      bad.write_in(mk(i));
      extra.write_in(mk(i));
      lost.write_in(mk(i));
      if (i > 0) begin
        ok.write_out(mk(i - 1));
        bad.write_out(mk((i == 3) ? 77 : i - 1));
        extra.write_out(mk(i - 1));
        if (i < 5) lost.write_out(mk(i - 1));
      end
    end
    ok.write_out(mk(5));
    bad.write_out(mk(5));
    extra.write_out(mk(5));
    extra.write_out(mk(9));
  endtask
  function void report_phase(uvm_phase phase);
    uvm_report_server s = uvm_report_server::get_server();
    expect_eq("matches of ok", ok.hits, 6);
    expect_eq("matches of bad", bad.hits, 5);
    expect_eq("matches of extra", extra.hits, 6);
    expect_eq("SB_DATA errors", s.get_id_count("SB_DATA"), 1);
    expect_eq("SB_EXTRA errors", s.get_id_count("SB_EXTRA"), 1);
    expect_eq("SB_LOST errors", s.get_id_count("SB_LOST"), 1);
    expect_eq("all errors", s.get_severity_count(UVM_ERROR), 3);
  endfunction
`)), `    expect_eq("checks that ran", checks, 7);`);

U(102, P(O('env_cfg', 'uvm_object', `  int n_agents = 1;
  bit has_sb   = 1;
${NO('env_cfg')}`) + '\n' + O('item', 'uvm_sequence_item', `  int data;\n${NO('item')}`) + '\n' + C('agent', 'uvm_agent', `  uvm_analysis_port #(item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
  endfunction
`) + '\n' + C('scoreboard', 'uvm_subscriber #(item)', `  int n = 0;
  function void write(item t);
    n++;
  endfunction
`) + '\n' + C('env', 'uvm_env', `  env_cfg    cfg;
  agent      agt[];
  scoreboard sb;
  // Read cfg from the config_db, name "cfg". Without one, use the defaults.
  // Build n_agents agents with the names agt0, agt1, ...
  // Build sb only if has_sb is 1. Connect every agent to it.
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    agt = new[1];
    agt[0] = agent::type_id::create("agt", this);
    sb = scoreboard::type_id::create("sb", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    super.connect_phase(phase);
    agt[0].ap.connect(sb.analysis_export);
  endfunction
`)), ind(C('test', 'uvm_test', `  env a, b, c;
  function void build_phase(uvm_phase phase);
    env_cfg x = env_cfg::type_id::create("x"), y = env_cfg::type_id::create("y");
    super.build_phase(phase);
    x.n_agents = 3;
    y.n_agents = 2;
    y.has_sb = 0;
    uvm_config_db#(env_cfg)::set(this, "a", "cfg", x);
    uvm_config_db#(env_cfg)::set(this, "b", "cfg", y);
    a = env::type_id::create("a", this);
    b = env::type_id::create("b", this);
    c = env::type_id::create("c", this);     // nobody gives c a cfg
  endfunction
  function void send(env e);
    item it = item::type_id::create("it");
    foreach (e.agt[i]) e.agt[i].ap.write(it);
  endfunction
  task run_phase(uvm_phase phase);
    send(a); send(b); send(c);
    expect_eq("agents in a", a.agt.size(), 3);
    expect_eq("agents in b", b.agt.size(), 2);
    expect_eq("agents in c", c.agt.size(), 1);
    expect_eq("name of the last agent in a", int'(a.agt[a.agt.size() - 1].get_name() == "agt2"), 1);
    expect_eq("items in the scoreboard of a", (a.sb != null) ? a.sb.n : -1, 3);
    expect_eq("b has no scoreboard", int'(b.sb == null), 1);
    expect_eq("items in the scoreboard of c", (c.sb != null) ? c.sb.n : -1, 1);
  endtask
`)), `    expect_eq("checks that ran", checks, 7);`);

U(103, P(ITEM + '\n' + LOGDRV + '\n' + O('smoke_seq', 'uvm_sequence #(item)', `${NO('smoke_seq')}  virtual function int count();
    return 2;
  endfunction
  task body();
    repeat (count()) begin
      req = item::type_id::create("req");
      start_item(req);
      if (!req.randomize()) \`uvm_error("RND", "randomize failed")
      finish_item(req);
    end
  endtask
`) + '\n' + O('full_seq', 'smoke_seq', `${NO('full_seq')}  virtual function int count();
    return 40;
  endfunction
`) + '\n' + C('base_test', 'uvm_test', `  driver drv;
  uvm_sequencer #(item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  // 1. Create a smoke_seq with the factory and start it on sqr.
  task run_phase(uvm_phase phase);
  endtask
  // 2. "PASS" only if there were no UVM_ERROR and no UVM_FATAL
  //    and the driver got at least one item. Otherwise "FAIL".
  function string verdict();
    return "PASS";
  endfunction
`) + '\n' + C('full_test', 'base_test', `  // 3. The same test with a full_seq. Do not copy the run_phase.
`)), ind(C('test', 'full_test', `  function void report_phase(uvm_phase phase);
    super.report_phase(phase);
    expect_eq("items sent by full_test", drv.got.size(), 40);
    expect_eq("verdict without errors", int'(verdict() == "PASS"), 1);
    drv.got.delete();
    expect_eq("verdict of a test that sent nothing", int'(verdict() == "FAIL"), 1);
    drv.got.push_back(1);
    \`uvm_error("PLANTED", "this error is part of the check")
    expect_eq("verdict after an error", int'(verdict() == "FAIL"), 1);
  endfunction
`)), `    expect_eq("checks that ran", checks, 4);`);
}
