// Tasks for August (Days 144 to 168): register model, reset and error tests, bug injection. Needs tasks-11.js. Used by chapters-13.js and chapters-14.js.
const TASK13 = {};
{
const {TIMER, IF, ITEM, DRIVER, MONITOR, AGENT, BASESEQ, CLK, HOOK, O, PK, C} = TASK11.src;
const V = (n, design, head, body, sv = false) => { TASK13[n] = {design, tb: svTB(head, body), sv}; };
const U = (n, ...x) => { TASK13[n] = uvmTask(...x); };
const withRtl = (n, rtl, what) => { const t = TASK13[n]; t.tb = t.tb.replace('\npackage chk_pkg;', `\n// ${what}\n${rtl}\npackage chk_pkg;`); };
// The timer with eight bugs to choose from. BUG = 0 is the good one.
const rep = (s, ...p) => { for (let i = 0; i < p.length; i += 2) { if (!s.includes(p[i])) throw Error('timer text: ' + p[i]); s = s.replace(p[i], () => p[i + 1]); } return s; };
const BUGGY = rep(TIMER,
  'module apb_timer #(parameter int WAITS = 0)', 'module apb_timer #(parameter int WAITS = 0, BUG = 0)',
  'PADDR == 8\'h08);', 'PADDR == 8\'h08 && BUG != 5);',
  'assign wmask   = {', "assign wmask   = (BUG == 1) ? '1 : {",
  'done && ctrl[1];', 'done && (ctrl[1] || BUG == 4);',
  'count <= 0; scratch <= 0;', "count <= 0; scratch <= 32'(BUG == 8);",
  '(count == 0) ? load', "(count == 32'(BUG == 3)) ? load",
  'if (ctrl[0] && count == 0) done <= 1;', "if (ctrl[0] && count == 32'(BUG == 3) && !(BUG == 2 && wr && PADDR == 8'h0C)) done <= 1;",
  'count <= (load & ~wmask) | (PWDATA & wmask);', 'if (BUG != 7) count <= (load & ~wmask) | (PWDATA & wmask);',
  'scratch <= (scratch & ~wmask) | (PWDATA & wmask);', "scratch <= ((scratch & ~wmask) | (PWDATA & wmask)) & ~((BUG == 6) ? 32'h0002_0000 : 32'h0);");
const HOOKB = (i, b) => HOOK(i).replace('.WAITS(0)', `.BUG(${b})`).replace(' dut ', ` dut${b} `);

/* ===== Verification plan ===== */
U(145, PK('', ITEM + '\n' + BASESEQ + '\n' + O('error_seq', 'apb_base_seq', `  int problems = 0;
  // 1. Write SCRATCH (10) = A5A55A5A.
  // 2. Five illegal transfers in this order: read 14, write 14, read 06,
  //    write 11, write 08. Write data FFFFFFFF.
  // 3. Directly after EACH of them read SCRATCH.
  // 4. problems + 1 for each illegal transfer without slverr, for each read of
  //    SCRATCH with slverr, and for each read of SCRATCH with a changed value.
  // After wr() and rd() the answer is still in req.slverr.
  task body();
  endtask
`)), `${ind(C('driver', 'uvm_driver #(apb_item)', `  // A model of the register block with three bugs to choose from
  int bug = 0;
  bit [31:0] scratch;
  bit last = 0;
  string log = "";
  task run_phase(uvm_phase phase);
    bit e;
    forever begin
      seq_item_port.get_next_item(req);
      #20;
      e = req.addr[1:0] != 0 || req.addr > 16 || (req.write && req.addr == 8);
      log = {log, req.write ? "W" : "R", $sformatf("%0h ", req.addr)};
      if (req.write && (req.addr == 16 || (bug == 2 && req.addr[7:2] == 4))) scratch = req.data;
      req.rdata  = (req.addr == 16) ? scratch : 0;
      req.slverr = e;
      if (bug == 1 && req.addr == 20) req.slverr = 0;
      if (bug == 3 && last) req.slverr = 1;
      last = e;
      seq_item_port.item_done();
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  driver drv;
  uvm_sequencer #(apb_item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    int want[4] = '{0, 2, 2, 5};
    string name[4] = '{"good design", "no error at 14", "a failed write changes SCRATCH", "the error sticks for one transfer more"};
    phase.raise_objection(this);
    for (int b = 0; b < 4; b++) begin
      error_seq s = error_seq::type_id::create("s");
      drv.bug = b; drv.log = ""; drv.last = 0;
      s.start(sqr);
      expect_eq({"problems, ", name[b]}, s.problems, want[b]);
      if (b == 0) expect_eq("order of the transfers",
        int'(drv.log == "W10 R14 R10 W14 R10 R6 R10 W11 R10 W8 R10 "), 1);
    end
    phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 5);`);

U(147, PK(IF, ITEM + '\n' + C('apb_driver', 'uvm_driver #(apb_item)', `  virtual apb_if vif;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  task transfer();                               // good, need not be changed
    vif.PSEL   <= 1;
    vif.PADDR  <= req.addr;
    vif.PWRITE <= req.write;
    vif.PWDATA <= req.data;
    vif.PSTRB  <= req.strb;
    @(posedge vif.PCLK);
    vif.PENABLE <= 1;
    do @(posedge vif.PCLK); while (!vif.PREADY);
    req.rdata  = vif.PRDATA;
    req.slverr = vif.PSLVERR;
    vif.PSEL    <= 0;
    vif.PENABLE <= 0;
  endtask
  // Reset (PRESETn = 0) can come at any time, also in the middle of a transfer.
  // 1. During reset PSEL = 0 and PENABLE = 0, at once, without waiting for a clock.
  // 2. The interrupted item is finished with item_done and slverr = 1. It is not repeated.
  // 3. After reset go on with the next item, at the second clock edge or later.
  task run_phase(uvm_phase phase);
    wait (vif.PRESETn);
    @(posedge vif.PCLK);
    forever begin
      seq_item_port.get_next_item(req);
      transfer();
      seq_item_port.item_done();
    end
  endtask
`)), `${ind(O('count_seq', 'uvm_sequence #(apb_item)', `  int wrong = 0, cut = 0, sent = 0;
  bit [31:0] model;
  bit known = 1;
  task body();
    for (int i = 0; i < 40; i++) begin
      req = apb_item::type_id::create("req");
      start_item(req);
      req.write = i[0] == 0; req.addr = 16; req.data = 100 + i; req.strb = req.write ? 4'hF : 4'h0;
      finish_item(req);
      sent++;
      if (req.slverr) begin cut++; model = 0; end
      else if (req.write) model = req.data;
      else if (req.rdata != model) wrong++;
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  apb_driver drv;
  uvm_sequencer #(apb_item) sqr;
  count_seq s;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = apb_driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    s = count_seq::type_id::create("s");
    phase.raise_objection(this);
    fork
      s.start(sqr);
      #20us;
    join_any
    expect_eq("items sent", s.sent, 40);
    expect_eq("interrupted items", s.cut, 3);
    expect_eq("wrong read data", s.wrong, 0);
    phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("violations of the protocol", bad, 0);
    expect_eq("PSEL or PENABLE during reset", inrst, 0);
    expect_eq("resets", rsts, 3);
    expect_eq("checks that ran", checks, 6);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.drv", "vif", bif);
`, `  logic PCLK = 0, PRESETn = 0;
  always #5 PCLK = ~PCLK;
  apb_if bif (PCLK, PRESETn);
${HOOK('bif', 2)}  int bad = 0, inrst = 0, rsts = 0;
  logic s = 0, e = 0, r = 0;
  // three resets: in a setup phase, in a wait state, in the last access clock
  initial begin
    #32 PRESETn = 1;
    repeat (3) begin
      #300;
      do @(posedge PCLK); while (!(bif.PSEL && (rsts == 0 ? !bif.PENABLE : rsts == 1 ? (bif.PENABLE && !bif.PREADY) : (bif.PENABLE && bif.PREADY)) && bif.PWRITE));
      #3;
      if (rsts == 0) begin                       // hit the setup phase itself
        do @(negedge PCLK); while (!(bif.PSEL && !bif.PENABLE && bif.PWRITE));
      end else if (rsts == 2) begin
        do @(negedge PCLK); while (!(bif.PSEL && bif.PENABLE && bif.PREADY && bif.PWRITE));
      end else begin
        do @(negedge PCLK); while (!(bif.PSEL && bif.PENABLE && !bif.PREADY && bif.PWRITE));
      end
      PRESETn = 0;
      rsts++;
      #37 PRESETn = 1;
    end
  end
  always @(negedge PRESETn) #1 if (rsts > 0 && (bif.PSEL || bif.PENABLE)) inrst++;
  always @(posedge PCLK) begin
    if (!PRESETn) begin if (bif.PSEL || bif.PENABLE) inrst++; s = 0; e = 0; r = 0; end
    else begin
      if (bif.PENABLE && !s) bad++;
      if (s && !(e && r) && (!bif.PSEL || !bif.PENABLE)) bad++;
      if (s && e && r && bif.PENABLE) bad++;
      s = bif.PSEL; e = bif.PENABLE; r = bif.PREADY;
    end
  end
`); withRtl(147, TIMER, 'The timer, as in July');

/* ===== Register model ===== */
const CTRLREG = O('ctrl_reg', 'uvm_reg', `  rand uvm_reg_field en, irq_en;
  virtual function void build();
    en     = uvm_reg_field::type_id::create("en");
    irq_en = uvm_reg_field::type_id::create("irq_en");
    //               size lsb access volatile reset has_reset is_rand byte_accessible
    en.configure    (this, 1, 0, "RW", 0, 0, 1, 1, 0);
    irq_en.configure(this, 1, 1, "RW", 0, 0, 1, 1, 0);
  endfunction
`).replace('super.new(name);', 'super.new(name, 32, UVM_NO_COVERAGE);');
const reg32 = s => s.replace('super.new(name);', 'super.new(name, 32, UVM_NO_COVERAGE);');
const REGS = CTRLREG + '\n' + reg32(O('word_reg', 'uvm_reg', `  rand uvm_reg_field b[4];     // four byte fields, because the bus has byte strobes
  virtual function void build();
    foreach (b[i]) begin
      b[i] = uvm_reg_field::type_id::create($sformatf("b%0d", i));
      b[i].configure(this, 8, 8 * i, "RW", 0, 0, 1, 1, 1);
    end
  endfunction
`)) + '\n' + reg32(O('count_reg', 'uvm_reg', `  uvm_reg_field value;
  virtual function void build();
    value = uvm_reg_field::type_id::create("value");
    value.configure(this, 32, 0, "RO", 1, 0, 1, 0, 0);
  endfunction
`)) + '\n' + reg32(O('status_reg', 'uvm_reg', `  rand uvm_reg_field done;
  virtual function void build();
    done = uvm_reg_field::type_id::create("done");
    done.configure(this, 1, 0, "W1C", 1, 0, 1, 1, 0);
  endfunction
`));
const BLOCK = O('timer_regs', 'uvm_reg_block', `  rand ctrl_reg   CTRL;
  rand word_reg   LOAD;
  rand count_reg  COUNT;
  rand status_reg STATUS;
  rand word_reg   SCRATCH;
  virtual function void build();
    CTRL    = ctrl_reg::type_id::create("CTRL");
    LOAD    = word_reg::type_id::create("LOAD");
    COUNT   = count_reg::type_id::create("COUNT");
    STATUS  = status_reg::type_id::create("STATUS");
    SCRATCH = word_reg::type_id::create("SCRATCH");
    CTRL.configure(this);    CTRL.build();
    LOAD.configure(this);    LOAD.build();
    COUNT.configure(this);   COUNT.build();
    STATUS.configure(this);  STATUS.build();
    SCRATCH.configure(this); SCRATCH.build();
    default_map = create_map("default_map", 0, 4, UVM_LITTLE_ENDIAN);
    default_map.add_reg(CTRL,    'h00, "RW");
    default_map.add_reg(LOAD,    'h04, "RW");
    default_map.add_reg(COUNT,   'h08, "RO");
    default_map.add_reg(STATUS,  'h0C, "RW");
    default_map.add_reg(SCRATCH, 'h10, "RW");
    lock_model();
  endfunction
`).replace('super.new(name);', 'super.new(name, UVM_NO_COVERAGE);');
const ADAPTER = O('apb_adapter', 'uvm_reg_adapter', `  virtual function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    apb_item t = apb_item::type_id::create("t");
    t.write = rw.kind == UVM_WRITE;
    t.addr  = rw.addr[7:0];
    t.data  = rw.data[31:0];
    t.strb  = t.write ? rw.byte_en[3:0] : 4'h0;
    return t;
  endfunction
  virtual function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    apb_item t;
    if (!$cast(t, bus_item)) begin
      \`uvm_fatal("CAST", "this is no apb_item")
      return;
    end
    rw.kind    = t.write ? UVM_WRITE : UVM_READ;
    rw.addr    = uvm_reg_addr_t'(t.addr);
    rw.data    = uvm_reg_data_t'(t.write ? t.data : t.rdata);
    rw.byte_en = t.write ? uvm_reg_byte_en_t'(t.strb) : '1;
    rw.status  = t.slverr ? UVM_NOT_OK : UVM_IS_OK;
  endfunction
`).replace('super.new(name);', 'super.new(name);\n    supports_byte_enable = 1;\n    provides_responses   = 0;   // our driver answers in the item itself');

U(150, PK('', CTRLREG + `
// Write three more classes: load/scratch (four 8 bit fields b[0] to b[3], "RW", individually
// accessible), count (one field "value", "RO", volatile), status (one bit "done", "W1C", volatile).
// All fields have the reset value 0.

` + O('timer_regs', 'uvm_reg_block', `  // Registers with the instance names CTRL, LOAD, COUNT, STATUS, SCRATCH
  // at the offsets 00, 04, 08, 0C, 10. 4 bytes wide, little endian. Lock the model at the end.
  rand ctrl_reg CTRL;
  virtual function void build();
    CTRL = ctrl_reg::type_id::create("CTRL");
    CTRL.configure(this);
    CTRL.build();
    default_map = create_map("default_map", 0, 4, UVM_LITTLE_ENDIAN);
    default_map.add_reg(CTRL, 'h00, "RW");
  endfunction
`).replace('super.new(name);', 'super.new(name, UVM_NO_COVERAGE);')), ind(C('test', 'uvm_test', `  timer_regs rm;
  function uvm_reg at(string name, int off);
    uvm_reg r = rm.get_reg_by_name(name);
    expect_eq({name, " exists"}, int'(r != null), 1);
    if (r != null) expect_eq({name, " offset"}, int'(r.get_offset()), off);
    return r;
  endfunction
  function void fld(uvm_reg r, string name, int bits, int lsb, string acc, bit vol);
    uvm_reg_field f;
    if (r == null) return;
    f = r.get_field_by_name(name);
    expect_eq({r.get_name(), ".", name, " exists"}, int'(f != null), 1);
    if (f == null) return;
    expect_eq({r.get_name(), ".", name, " size"}, int'(f.get_n_bits()), bits);
    expect_eq({r.get_name(), ".", name, " position"}, int'(f.get_lsb_pos()), lsb);
    expect_eq({r.get_name(), ".", name, " access"}, int'(f.get_access() == acc), 1);
    expect_eq({r.get_name(), ".", name, " volatile"}, int'(f.is_volatile()), int'(vol));
    expect_eq({r.get_name(), ".", name, " has a reset"}, int'(f.has_reset()), 1);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_reg r, all[$];
    rm = timer_regs::type_id::create("rm");
    rm.build();
    expect_eq("model is locked", int'(rm.is_locked()), 1);
    rm.get_registers(all);
    expect_eq("number of registers", all.size(), 5);
    r = at("CTRL", 0);     fld(r, "en", 1, 0, "RW", 0); fld(r, "irq_en", 1, 1, "RW", 0);
    r = at("LOAD", 4);     for (int i = 0; i < 4; i++) fld(r, $sformatf("b%0d", i), 8, 8 * i, "RW", 0);
    r = at("COUNT", 8);    fld(r, "value", 32, 0, "RO", 1);
    r = at("STATUS", 12);  fld(r, "done", 1, 0, "W1C", 1);
    r = at("SCRATCH", 16); for (int i = 0; i < 4; i++) fld(r, $sformatf("b%0d", i), 8, 8 * i, "RW", 0);
    if (r != null) begin
      rm.reset();
      void'(r.predict('hAABBCCDD));
      expect_eq("mirror of SCRATCH", int'(r.get_mirrored_value()), 'hAABBCCDD);
      void'(r.predict('h11223344, 4'b0010, UVM_PREDICT_WRITE));
      expect_eq("mirror after a write of byte 1", int'(r.get_mirrored_value()), 'hAABB33DD);
    end
  endtask
`)), `    expect_eq("checks that ran", checks, 86);`);

U(151, PK('', ITEM + '\n' + O('apb_adapter', 'uvm_reg_adapter', `  // Register model to bus. In a read all strobes are 0, in a write they come from byte_en.
  virtual function uvm_sequence_item reg2bus(const ref uvm_reg_bus_op rw);
    apb_item t = apb_item::type_id::create("t");
    t.addr = rw.addr[7:0];
    return t;
  endfunction
  // Bus to register model: kind, addr, data (of a read: rdata), byte_en, status.
  // In a read all bytes count: byte_en = '1. slverr means UVM_NOT_OK.
  // In new(): the bus has byte strobes, and the driver does not send separate responses.
  virtual function void bus2reg(uvm_sequence_item bus_item, ref uvm_reg_bus_op rw);
    rw.status = UVM_IS_OK;
  endfunction
`)), ind(C('test', 'uvm_test', `  apb_adapter a;
  function void out(uvm_access_e k, int ad, int d, int be, int strb);
    uvm_reg_bus_op rw;
    apb_item t;
    rw.kind = k; rw.addr = uvm_reg_addr_t'(ad); rw.data = uvm_reg_data_t'(d); rw.byte_en = uvm_reg_byte_en_t'(be); rw.n_bits = 32;
    if (!$cast(t, a.reg2bus(rw)) || t == null) begin expect_eq("reg2bus returns an apb_item", 0, 1); return; end
    expect_eq("reg2bus write", int'(t.write), int'(k == UVM_WRITE));
    expect_eq("reg2bus addr", int'(t.addr), ad);
    if (k == UVM_WRITE) expect_eq("reg2bus data", int'(t.data), d);
    expect_eq("reg2bus strb", int'(t.strb), strb);
  endfunction
  function void back(bit w, int ad, int d, int s, int r, bit e, int be);
    uvm_reg_bus_op rw;
    apb_item t = apb_item::type_id::create("t");
    t.write = w; t.addr = 8'(ad); t.data = d; t.strb = 4'(s); t.rdata = r; t.slverr = e;
    a.bus2reg(t, rw);
    expect_eq("bus2reg kind", int'(rw.kind == UVM_WRITE), int'(w));
    expect_eq("bus2reg addr", int'(rw.addr), ad);
    expect_eq("bus2reg data", int'(rw.data), w ? d : r);
    expect_eq("bus2reg byte_en", int'(rw.byte_en[3:0]), be);
    expect_eq("bus2reg status", int'(rw.status == UVM_IS_OK), int'(!e));
  endfunction
  task run_phase(uvm_phase phase);
    a = apb_adapter::type_id::create("a");
    expect_eq("supports_byte_enable", int'(a.supports_byte_enable), 1);
    expect_eq("provides_responses", int'(a.provides_responses), 0);
    out(UVM_WRITE, 'h10, 'h1234, 15, 15);
    out(UVM_WRITE, 'h04, 'h5678, 2, 2);
    out(UVM_READ,  'h08, 0, 15, 0);
    back(1, 'h10, 'hCAFE, 5, 'h77, 0, 5);
    back(0, 'h08, 'h99, 0, 'hBEEF, 0, 15);
    back(1, 'h08, 1, 15, 0, 1, 15);
    back(0, 'h14, 0, 0, 0, 1, 15);
  endtask
`)), `    expect_eq("checks that ran", checks, 33);`);

U(152, PK(IF, [ITEM, DRIVER, MONITOR, AGENT, REGS, BLOCK, ADAPTER, '// ---------- your part ----------\n' + C('reg_env', 'uvm_env', `  apb_agent   agt;
  timer_regs  rm;
  apb_adapter adapter;
  uvm_reg_predictor #(apb_item) pred;
  // 1. Create all four. rm and adapter are objects, not components. The model needs rm.build().
  // 2. Tell the map of rm which sequencer and which adapter it uses.
  // 3. Prediction only from what the monitor sees: automatic prediction off,
  //    predictor gets map and adapter, and is connected to the agent.
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    agt = apb_agent::type_id::create("agt", this);
  endfunction
`)].join('\n')), `${ind(O('raw_seq', 'uvm_sequence #(apb_item)', `  // past the register model, directly on the bus
  task wr(int a, int d, int s = 15);
    req = apb_item::type_id::create("req");
    start_item(req);
    req.write = 1; req.addr = 8'(a); req.data = d; req.strb = 4'(s);
    finish_item(req);
  endtask
  task body();
    wr('h10, 'h11223344);
    wr('h10, 'hAABBCCDD, 4'b0101);
    wr('h04, 100);
    wr('h08, 'h5555);
  endtask
`))}
${ind(C('test', 'uvm_test', `  reg_env env;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    env = reg_env::type_id::create("env", this);
  endfunction
  task run_phase(uvm_phase phase);
    uvm_status_e st;
    uvm_reg_data_t d;
    raw_seq s = raw_seq::type_id::create("s");
    if (env.rm == null || env.pred == null || env.adapter == null) begin
      \`uvm_error("NOREG", "rm, pred or adapter is missing in reg_env")
      return;
    end
    if (env.rm.default_map == null || env.rm.default_map.get_sequencer() == null) begin
      \`uvm_error("NOSQR", "the map has no sequencer")
      return;
    end
    phase.raise_objection(this);
    env.rm.reset();
    expect_eq("auto predict", int'(env.rm.default_map.get_auto_predict()), 0);
    s.start(env.agt.sqr);
    #20;
    expect_eq("mirror of SCRATCH after bus writes", int'(env.rm.SCRATCH.get_mirrored_value()), 'h11BB33DD);
    expect_eq("mirror of LOAD", int'(env.rm.LOAD.get_mirrored_value()), 100);
    expect_eq("mirror of COUNT, read only", int'(env.rm.COUNT.get_mirrored_value()), 0);
    env.rm.CTRL.write(st, 2);
    expect_eq("write CTRL, status", int'(st == UVM_IS_OK), 1);
    env.rm.CTRL.read(st, d);
    expect_eq("read CTRL", int'(d), 2);
    env.rm.COUNT.read(st, d);
    expect_eq("read COUNT", int'(d), 100);
    #20;
    expect_eq("mirror of COUNT after the read", int'(env.rm.COUNT.get_mirrored_value()), 100);
    env.rm.SCRATCH.mirror(st, UVM_CHECK);
    env.rm.SCRATCH.b[3].set(8'h77);
    env.rm.SCRATCH.update(st);
    #20;
    env.rm.SCRATCH.read(st, d);
    expect_eq("SCRATCH after set and update", int'(d), 'h77BB33DD);
    phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("transfers at the pins", xfers, 10);
    expect_eq("UVM_ERROR", uvm_report_server::get_server().get_severity_count(UVM_ERROR), 0);
    expect_eq("checks that ran", checks, 11);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.env.agt.*", "vif", bif);
`, CLK + `  apb_if bif (PCLK, PRESETn);
${HOOK('bif', 1)}  int xfers = 0;
  always @(posedge PCLK) if (PRESETn && bif.PSEL && bif.PENABLE && bif.PREADY) xfers++;
`); withRtl(152, TIMER, 'The timer, as in July');

U(153, PK(IF, [ITEM, DRIVER, MONITOR, AGENT, REGS, BLOCK, ADAPTER, O('reg_check_seq', 'uvm_sequence #(uvm_sequence_item)', `  timer_regs rm;               // set by the test, already connected to the bus
  int found = 0;               // result: number of UVM_ERROR that this sequence has caused
  // 1. Run uvm_reg_hw_reset_seq, then uvm_reg_bit_bash_seq on rm: set .model, start(null).
  //    Why in this order?
  // 2. Both sequences silently skip volatile fields. For the reset test we want
  //    COUNT.value and STATUS.done compared: set_compare(UVM_CHECK) before it. Back to
  //    UVM_NO_CHECK before the bit bash test, because a write to COUNT is an error.
  // 3. Set found.
  task body();
  endtask
`)].join('\n')), ind(C('test', 'uvm_test', `  apb_agent   agt[3];
  timer_regs  rm[3];
  apb_adapter ad[3];
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    for (int i = 0; i < 3; i++) begin
      agt[i] = apb_agent::type_id::create($sformatf("agt%0d", i), this);
      ad[i]  = apb_adapter::type_id::create("ad");
      rm[i]  = timer_regs::type_id::create($sformatf("rm%0d", i));
      rm[i].build();
    end
  endfunction
  function void connect_phase(uvm_phase phase);
    for (int i = 0; i < 3; i++) begin
      rm[i].default_map.set_sequencer(agt[i].sqr, ad[i]);
      rm[i].default_map.set_auto_predict(1);
    end
  endfunction
  function int errs();
    return uvm_report_server::get_server().get_severity_count(UVM_ERROR);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #50;
    for (int i = 0; i < 3; i++) begin
      reg_check_seq s = reg_check_seq::type_id::create("s");
      int before_ = errs();
      s.rm = rm[i];
      s.start(null);
      expect_eq("found is the number of new errors", s.found, errs() - before_);
      if (i == 0) expect_eq("good design: errors", s.found, 0);
      if (i == 1) expect_eq("wrong reset value found", int'(s.found > 0), 1);
      if (i == 2) expect_eq("stuck bit found", int'(s.found > 0), 1);
    end
    phase.drop_objection(this);
  endtask
`)), `    expect_eq("SCRATCH was written, transfers", int'(xw > 60), 1);
    expect_eq("writes to COUNT", cw, 0);
    expect_eq("COUNT and STATUS were read before the first write", int'(cr == 2), 1);
    expect_eq("checks that ran", checks, 9);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.agt0.*", "vif", b0);
    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.agt1.*", "vif", b8);
    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.agt2.*", "vif", b6);
`, CLK + `  apb_if b0 (PCLK, PRESETn);
  apb_if b8 (PCLK, PRESETn);
  apb_if b6 (PCLK, PRESETn);
${HOOKB('b0', 0)}${HOOKB('b8', 8)}${HOOKB('b6', 6)}  int xw = 0, cw = 0, cr = 0;
  bit w = 0;
  always @(posedge PCLK) if (b0.PSEL && b0.PENABLE && b0.PREADY) begin
    if (b0.PWRITE && b0.PADDR == 8'h10) xw++;
    if (b0.PWRITE && b0.PADDR == 8'h08) cw++;
    if (!b0.PWRITE && (b0.PADDR == 8'h08 || b0.PADDR == 8'h0C) && !w) cr++;
    if (b0.PWRITE) w = 1;
  end
`); withRtl(153, BUGGY, 'The timer again, now with bugs that can be switched on');

/* ===== Coverage closure ===== */
V(156, `// Random register accesses that go where coverage is still missing.
class smart_item;
  rand bit [2:0] r;            // 0 CTRL, 1 LOAD, 2 COUNT, 3 STATUS, 4 SCRATCH, 5 other
  int w0 = 1, w1 = 1, w2 = 1, w3 = 1, w4 = 1, w5 = 1;      // weights
  // 1. r is 0 to 5, distributed according to the weights.
  constraint c_r { r <= 5; }
  // 2. Weight 1 for a bin that has hits, 10 for an empty one.
  //    If no bin is empty, all weights are 1. No bin may ever get the weight 0.
  function void retarget(int hits[6]);
  endfunction
endclass`, `module tb;
  smart_item it = new;`, `  int n[6];
  task run(int k);
    n = '{default: 0};
    repeat (k) begin
      if (!it.randomize()) begin expect_eq("randomize", 0, 1); return; end
      if (it.r > 5) begin expect_eq("r is at most 5", int'(it.r), 5); return; end
      n[it.r]++;
    end
  endtask
  function int even();                           // all bins between 8 and 28 percent of 300
    foreach (n[i]) if (n[i] < 24 || n[i] > 84) return 0;
    return 1;
  endfunction
  initial begin
    run(300); expect_eq("equal weights at the start", even(), 1);
    it.retarget('{40, 7, 0, 12, 55, 0});
    run(300);
    expect_eq("most accesses go to the empty bins 2 and 5", int'(n[2] + n[5] > 210), 1);
    expect_eq("both of them get a share", int'(n[2] > 90 && n[5] > 90), 1);
    expect_eq("the others are not forgotten", int'(n[0] + n[1] + n[3] + n[4] > 15), 1);
    it.retarget('{40, 7, 9, 12, 55, 0});
    run(300);
    expect_eq("now only bin 5 is empty", int'(n[5] > 150 && n[2] < 60), 1);
    it.retarget('{1, 1, 1, 1, 1, 1});
    run(300); expect_eq("everything hit: equal again", even(), 1);
    it.retarget('{0, 0, 0, 0, 0, 0});
    run(300); expect_eq("everything empty: equal", even(), 1);`, true);

V(157, `// A coverage report with exclusions. Every exclusion needs a reason.
class cov_report;
  int    hits[string];         // bin name -> hits. All bins are created with add().
  string why[string];          // excluded bin -> reason
  function void add(string b, int h);
    hits[b] = h;
  endfunction
  // 1. Exclude bin b. Refuse (return 0, change nothing) if there is no such bin,
  //    or if the reason is empty.
  function bit exclude(string b, string reason);
    why[b] = reason;
    return 1;
  endfunction
  // 2. Percent of the bins that count (not excluded) with at least one hit, rounded down.
  //    100 if no bin is left.
  function int percent();
    return 0;
  endfunction
  // 3. Number of excluded bins that were hit after all: here the reason is wrong.
  function int suspicious();
    return 0;
  endfunction
endclass`, `module tb;
  cov_report c = new;`, `  initial begin
    expect_eq("no bins at all", c.percent(), 100);
    c.add("CTRL.r", 5); c.add("CTRL.w", 3); c.add("LOAD.r", 0); c.add("STATUS.w", 1);
    c.add("COUNT.w_ok", 0); c.add("w4", 0);
    expect_eq("3 of 6", c.percent(), 50);
    expect_eq("exclude with a reason", int'(c.exclude("COUNT.w_ok", "COUNT is read only, spec 1.3")), 1);
    expect_eq("3 of 5", c.percent(), 60);
    expect_eq("exclude without a reason", int'(c.exclude("w4", "")), 0);
    expect_eq("still 3 of 5", c.percent(), 60);
    expect_eq("unknown bin", int'(c.exclude("COUNT.x", "typing error")), 0);
    expect_eq("the unknown bin was not created", c.hits.size(), 6);
    expect_eq("nothing suspicious", c.suspicious(), 0);
    expect_eq("w4", int'(c.exclude("w4", "built with WAITS = 1")), 1);
    expect_eq("3 of 4", c.percent(), 75);
    c.add("w4", 2);
    expect_eq("an excluded bin has hits", c.suspicious(), 1);
    expect_eq("excluded bins do not count even with hits", c.percent(), 75);
    c.add("LOAD.r", 1);
    expect_eq("4 of 4", c.percent(), 100);`, true);

V(158, `// Which transfer directly follows which? Kinds: 0 good read, 1 good write, 2 error.
class pair_cov;
  int x[3][3];                 // x[before][now]
  int raw = 0;                 // good write, directly followed by a good read of the same address
  // 1. Call sample once for each transfer. The first one after new() or
  //    restart() forms no pair, because nothing comes before it.
  function void sample(bit write, bit [7:0] addr, bit err);
    x[write][write]++;
  endfunction
  // 2. After a reset of the design: forget the last transfer, keep the counts.
  function void restart();
  endfunction
  // 3. Ten bins: the nine pairs and raw. Percent with at least one hit, rounded down.
  function int percent();
    return 0;
  endfunction
endclass`, `module tb;
  pair_cov c = new;`, `  initial begin
    c.sample(1, 4, 0);
    expect_eq("one transfer is no pair", c.percent(), 0);
    c.sample(0, 4, 0);
    expect_eq("write, then read", c.x[1][0], 1);
    expect_eq("read after write, same address", c.raw, 1);
    expect_eq("2 of 10", c.percent(), 20);
    c.sample(0, 8, 0);
    expect_eq("read, then read", c.x[0][0], 1);
    c.sample(1, 8, 1);
    expect_eq("read, then error", c.x[0][2], 1);
    c.sample(0, 8, 0);
    expect_eq("error, then read", c.x[2][0], 1);
    expect_eq("a failed write does not count for raw", c.raw, 1);
    c.sample(1, 16, 0);
    c.restart();
    c.sample(0, 16, 0);
    expect_eq("no pair across a reset", c.x[1][0], 1);
    expect_eq("no raw across a reset", c.raw, 1);
    c.sample(1, 0, 0); c.sample(1, 4, 0); c.sample(0, 16, 0);
    expect_eq("write, then write", c.x[1][1], 1);
    expect_eq("read of another address", c.raw, 1);
    expect_eq("6 pairs and raw", c.percent(), 70);
    c.sample(1, 20, 1); c.sample(0, 20, 1); c.sample(1, 16, 0); c.sample(0, 20, 1);
    expect_eq("error, then error", c.x[2][2], 1);
    expect_eq("everything", c.percent(), 100);`, true);

/* ===== Bug injection and reviews ===== */
V(159, `// A directed test for the timer. It must pass on the good design and find each of eight bugs.
module timer_test (
  input  logic        PCLK,
  output logic        PRESETn, PSEL, PENABLE, PWRITE,
  output logic [7:0]  PADDR,
  output logic [31:0] PWDATA,
  output logic [3:0]  PSTRB,
  input  logic [31:0] PRDATA,
  input  logic        PREADY, PSLVERR, irq,
  output int          errors,
  output logic        finished
);
  // Tools. A transfer takes two clocks here. err is PSLVERR of the last transfer.
  logic err;
  logic [31:0] d;
  task check(input int got, input int want);
    if (got != want) errors++;
  endtask
  task xfer(input logic w, input logic [7:0] a, input logic [31:0] x, input logic [3:0] s);
    PSEL = 1; PENABLE = 0; PWRITE = w; PADDR = a; PWDATA = x; PSTRB = s;
    @(negedge PCLK) PENABLE = 1;
    #4 d = PRDATA; err = PSLVERR;
    @(negedge PCLK) PSEL = 0; PENABLE = 0;
  endtask
  task wr(input logic [7:0] a, input logic [31:0] x, input logic [3:0] s = 15); xfer(1, a, x, s); endtask
  task rd(input logic [7:0] a); xfer(0, a, 0, 0); endtask          // result in d
  task reset();
    PRESETn = 0; PSEL = 0; PENABLE = 0;
    repeat (2) @(negedge PCLK);
    PRESETn = 1;
    @(negedge PCLK);
  endtask

  initial begin
    errors = 0; finished = 0;
    reset();
    // The bugs: 1 strobes ignored, 2 clear wins over set, 3 period one clock too short,
    // 4 irq without irq_en, 5 no error for a write to COUNT, 6 one bit of SCRATCH stuck,
    // 7 LOAD does not set COUNT, 8 wrong reset value.
    // ---------- your test ----------
    wr(8'h10, 32'h12345678);
    rd(8'h10);
    check(d, 32'h12345678);
    // -------------------------------
    finished = 1;
  end
endmodule`, `module tb;
  logic PCLK = 0;
  always #5 PCLK = ~PCLK;
  int   e[9];
  logic [8:0] fin;
  for (genvar g = 0; g < 9; g++) begin : u
    logic PRESETn, PSEL, PENABLE, PWRITE, PREADY, PSLVERR, irq, finished;
    logic [7:0] PADDR;
    logic [31:0] PWDATA, PRDATA;
    logic [3:0] PSTRB;
    int errors;
    timer_test t (.*);
    apb_timer #(.BUG(g)) dut (.*);
    assign e[g] = errors;
    assign fin[g] = finished;
  end`, `  initial begin
    for (int i = 0; i < 20000 && fin !== 9'h1FF; i++) @(posedge PCLK);
    expect_eq("the test comes to an end", int'(fin === 9'h1FF), 1);
    expect_eq("errors on the good design", e[0], 0);
    for (int b = 1; b < 9; b++) expect_eq($sformatf("bug %0d found", b), int'(e[b] > 0), 1);`, true);
TASK13[159].tb = TASK13[159].tb.replace('`timescale 1ns/1ps\n', '`timescale 1ns/1ps\n// The timer with bugs that can be switched on\n' + BUGGY);

V(164, `// Your colleague asks for a review. 00 DIR, 04 OUT, 08 IN (read only). 8 pins.
// There are five mistakes. Find them by reading, then correct them.
module apb_gpio (
  input             PCLK, PRESETn, PSEL, PENABLE, PWRITE,
  input      [7:0]  PADDR,
  input      [31:0] PWDATA,
  output reg [31:0] PRDATA,
  output            PREADY, PSLVERR,
  input      [7:0]  pin_in,
  output reg [7:0]  dir, out
);
  wire bad = PADDR != 8'h00 && PADDR != 8'h04 && PADDR != 8'h08;
  assign PREADY  = 1'b1;
  assign PSLVERR = PSEL && PENABLE && bad;       // also for a write to IN: see the spec

  always @(posedge PCLK or negedge PRESETn)
    if (!PRESETn)
      out <= 8'h00;
    else if (PSEL && PWRITE) begin
      if (PADDR == 8'h00) dir <= PWDATA[7:0];
      if (PADDR == 8'h04) out <= PWDATA[7:0];
    end

  always @(*)
    if (PSEL && !PWRITE)
      case (PADDR)
        8'h00: PRDATA = {24'd0, dir};
        8'h04: PRDATA = {24'd0, out};
        8'h08: PRDATA = {24'd0, pin_in};         // the pins are asynchronous
      endcase
endmodule`, `module tb;
  reg PCLK = 0, PRESETn = 1, PSEL = 0, PENABLE = 0, PWRITE = 0;
  reg [7:0] PADDR = 0, pin_in = 8'h00;
  reg [31:0] PWDATA = 0;
  wire [31:0] PRDATA;
  wire PREADY, PSLVERR;
  wire [7:0] dir, out;
  apb_gpio dut (.PCLK(PCLK), .PRESETn(PRESETn), .PSEL(PSEL), .PENABLE(PENABLE), .PWRITE(PWRITE), .PADDR(PADDR),
    .PWDATA(PWDATA), .PRDATA(PRDATA), .PREADY(PREADY), .PSLVERR(PSLVERR), .pin_in(pin_in), .dir(dir), .out(out));
  always #5 PCLK = ~PCLK;`, `  reg [31:0] d;
  reg e;
  task xfer(input w, input [7:0] a, input [31:0] x);
    begin
      PSEL = 1; PENABLE = 0; PWRITE = w; PADDR = a; PWDATA = x;
      @(negedge PCLK) PENABLE = 1;
      #4 d = PRDATA; e = PSLVERR;
      @(negedge PCLK) PSEL = 0; PENABLE = 0;
      #1;
    end
  endtask
  initial begin
    #2 PRESETn = 0;
    #20 expect_eq("dir after reset", dir === 8'h00, 1);
    expect_eq("out after reset", out === 8'h00, 1);
    @(negedge PCLK) PRESETn = 1;
    xfer(1, 8'h00, 32'hF0); expect_eq("write DIR", dir === 8'hF0, 1);
    xfer(1, 8'h04, 32'hA5); expect_eq("write OUT", out === 8'hA5, 1);
    xfer(0, 8'h00, 0);      expect_eq("read DIR", d, 32'hF0);
    xfer(0, 8'h04, 0);      expect_eq("read OUT", d, 32'hA5); expect_eq("no error", e, 0);
    PSEL = 1; PENABLE = 0; PWRITE = 1; PADDR = 4; PWDATA = 32'h3C;
    @(negedge PCLK) expect_eq("OUT does not change after the setup phase", out, 8'hA5);
    PENABLE = 1;
    @(negedge PCLK) expect_eq("but after the access phase", out, 8'h3C);
    PSEL = 0; PENABLE = 0;
    xfer(0, 8'h0C, 0);      expect_eq("read of 0C: error", e, 1); expect_eq("read of 0C: data 0", d, 0);
    #1 expect_eq("PRDATA is 0 when idle", PRDATA, 0);
    xfer(1, 8'h08, 32'hFF); expect_eq("write to IN: error", e, 1);
    xfer(0, 8'h08, 0);      expect_eq("read of IN: no error", e, 0);
    @(negedge PCLK) pin_in = 8'h81;
    PSEL = 1; PENABLE = 1; PWRITE = 0; PADDR = 8;
    #2 expect_eq("IN: not visible at once", PRDATA, 0);
    @(negedge PCLK) expect_eq("IN: not after one clock", PRDATA, 0);
    @(negedge PCLK) expect_eq("IN: after two clocks", PRDATA, 32'h81);
    PSEL = 0; PENABLE = 0;`);

V(165, `// Five assertions that a colleague wrote for the inside of the timer.
// Each one compiles, and each one is wrong: too weak or too strict. Correct them.
// clr: this clock ends with a write of 1 to STATUS. wload: this clock ends with a write to LOAD.
module timer_check (
  input  logic        PCLK, PRESETn, en, irq_en, done, irq, clr, wload,
  input  logic [31:0] load, count,
  output int          f1, f2, f3, f4, f5
);
  initial begin f1 = 0; f2 = 0; f3 = 0; f4 = 0; f5 = 0; end
  default clocking cb @(posedge PCLK); endclocking
  default disable iff (!PRESETn);
  // 1. irq is 1 exactly when done and irq_en are 1.
  a1: assert property (irq |-> done) else f1++;
  // 2. After a clock with en = 1 and count = 0, count is equal to load. Also when LOAD is written.
  a2: assert property (en && count == 0 |=> count == $past(load)) else f2++;
  // 3. After a clock with en = 1 and count = 0, done is 1. Set wins over clear.
  a3: assert property (en && count == 0 && !clr |=> done) else f3++;
  // 4. As long as en = 0, count changes only through a write to LOAD.
  a4: assert property ($fell(en) |=> $stable(count)) else f4++;
  // 5. done goes away only through clr.
  a5: assert property (done |=> done) else f5++;
endmodule`, `module tb;
  logic PCLK = 0, PRESETn = 0, en = 0, irq_en = 0, done = 0, irq = 0, clr = 0, wload = 0;
  logic [31:0] load = 0, count = 0;
  int f1, f2, f3, f4, f5, o1 = 0, o2 = 0, o3 = 0, o4 = 0, o5 = 0;
  timer_check dut (.*);
  always #5 PCLK = ~PCLK;
  // one clock: en, irq_en, load, count, done, irq, clr, wload
  task d(logic a, logic b, int l, int c, logic dn, logic i, logic cl = 0, logic wl = 0);
    en = a; irq_en = b; load = l; count = c; done = dn; irq = i; clr = cl; wload = wl;
    @(negedge PCLK);
  endtask
  task look(string what, int want);
    int m;
    PRESETn = 0; d(0, 0, 0, 0, 0, 0); PRESETn = 1;
    m = int'(f1 > o1) | (int'(f2 > o2) << 1) | (int'(f3 > o3) << 2) | (int'(f4 > o4) << 3) | (int'(f5 > o5) << 4);
    expect_eq(what, m, want);
    o1 = f1; o2 = f2; o3 = f3; o4 = f4; o5 = f5;
  endtask`, `  initial begin
    d(0, 0, 0, 0, 0, 0);
    PRESETn = 1;
    d(0,1,2,2,0,0); d(1,1,2,2,0,0); d(1,1,2,1,0,0); d(1,1,2,0,0,0); d(1,1,2,2,1,1); d(1,1,2,1,1,1);
    look("a normal period", 0);
    d(1,0,2,0,0,0); d(1,0,2,2,1,0); d(1,0,2,1,1,0);                       look("done without irq_en: no irq", 0);
    d(1,1,2,0,0,0); d(1,1,2,2,1,1,1); d(1,1,2,1,0,0);                     look("clear works", 0);
    d(1,0,5,0,0,0,0,1); d(1,0,9,9,1,0); d(1,0,9,8,1,0);                   look("LOAD is written in the reload clock", 0);
    d(1,0,3,0,1,0,1); d(1,0,3,3,1,0);                                     look("set and clear in one clock, done stays", 0);
    d(0,0,3,3,0,0,0,1); d(0,0,7,7,0,0); d(0,0,7,7,0,0);                   look("LOAD written while off", 0);
    d(1,0,4,3,0,0); d(0,0,4,2,0,0); d(0,0,4,2,0,0);                       look("stopped", 0);
    d(0,1,2,2,1,0);                                                       look("irq is missing", 1);
    d(0,0,2,2,1,1);                                                       look("irq without irq_en", 1);
    d(1,0,6,0,0,0); d(1,0,6,5,1,0);                                       look("wrong value after 0", 2);
    d(1,0,6,0,0,0); d(1,0,6,6,0,0);                                       look("done does not come", 4);
    d(1,0,6,0,1,0,1); d(1,0,6,6,0,0);                                     look("clear wins over set", 4);
    d(0,0,6,6,0,0); d(0,0,6,6,0,0); d(0,0,6,6,0,0); d(0,0,6,5,0,0);       look("count runs although it is off", 8);
    d(0,0,6,6,1,0); d(0,0,6,6,0,0);                                       look("done disappears by itself", 16);`, true);
TASK13.src = {REGS, BLOCK, ADAPTER, BUGGY};
}
