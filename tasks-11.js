// Tasks for July (Days 124 to 143): one APB timer, from the protocol to the first UVM test. Used by chapters-11.js and chapters-12.js.
const TASK11 = {};
{
const V = (n, design, head, body, sv = false) => { TASK11[n] = {design, tb: svTB(head, body), sv}; };
const U = (n, ...x) => { TASK11[n] = uvmTask(...x); }, C = UC;
const O = (name, base, body) => `class ${name} extends ${base};\n  \`uvm_object_utils(${name})\n  function new(string name = "${name}");\n    super.new(name);\n  endfunction\n${body}endclass\n`;
const PK = (before, body) => before + '\npackage my_pkg;\n  import uvm_pkg::*;\n\n' + ind(body) + 'endpackage';

/* ===== The block that everything is about ===== */
const TIMER = `// APB timer. Offsets: 00 CTRL {irq_en, en}, 04 LOAD, 08 COUNT (read only),
// 0C STATUS {done, write 1 to clear}, 10 SCRATCH
module apb_timer #(parameter int WAITS = 0) (
  input  logic        PCLK, PRESETn, PSEL, PENABLE, PWRITE,
  input  logic [7:0]  PADDR,
  input  logic [31:0] PWDATA,
  input  logic [3:0]  PSTRB,
  output logic [31:0] PRDATA,
  output logic        PREADY, PSLVERR, irq
);
  logic [1:0]  ctrl;
  logic [31:0] load, count, scratch, wmask;
  logic        done;
  logic [3:0]  w;
  wire access = PSEL && PENABLE;
  wire bad    = PADDR[1:0] != 0 || PADDR > 8'h10 || (PWRITE && PADDR == 8'h08);
  wire wr     = access && PREADY && PWRITE && !bad;
  assign wmask   = {{8{PSTRB[3]}}, {8{PSTRB[2]}}, {8{PSTRB[1]}}, {8{PSTRB[0]}}};
  assign PREADY  = !access || w == 4'(WAITS);
  assign PSLVERR = access && PREADY && bad;
  assign irq     = done && ctrl[1];
  always_ff @(posedge PCLK or negedge PRESETn)
    if (!PRESETn) w <= 0;
    else          w <= (access && !PREADY) ? w + 4'd1 : 4'd0;
  always_ff @(posedge PCLK or negedge PRESETn)
    if (!PRESETn) begin
      ctrl <= 0; load <= 0; count <= 0; scratch <= 0; done <= 0;
    end else begin
      if (ctrl[0]) count <= (count == 0) ? load : count - 1;
      if (wr && PADDR == 8'h0C && PSTRB[0] && PWDATA[0]) done <= 0;
      if (ctrl[0] && count == 0) done <= 1;            // set wins over clear
      if (wr && PADDR == 8'h00 && PSTRB[0]) ctrl <= PWDATA[1:0];
      if (wr && PADDR == 8'h04) begin
        load  <= (load & ~wmask) | (PWDATA & wmask);
        count <= (load & ~wmask) | (PWDATA & wmask);
      end
      if (wr && PADDR == 8'h10) scratch <= (scratch & ~wmask) | (PWDATA & wmask);
    end
  always_comb begin
    PRDATA = 0;
    if (access && !PWRITE && !bad)
      case (PADDR)
        8'h00:   PRDATA = {30'd0, ctrl};
        8'h04:   PRDATA = load;
        8'h08:   PRDATA = count;
        8'h0C:   PRDATA = {31'd0, done};
        default: PRDATA = scratch;
      endcase
  end
endmodule
`;

/* ===== Protocol ===== */
V(125, `// An APB requester. start = 1 while busy = 0 begins one transfer.
// setup phase:  PSEL = 1, PENABLE = 0, one clock
// access phase: PSEL = 1, PENABLE = 1, until PREADY = 1 at the clock edge
// Then PSEL = PENABLE = 0, and done = 1 for one clock with rdata and err.
module apb_requester (
  input  wire        PCLK, PRESETn,
  input  wire        start, write,
  input  wire [7:0]  addr,
  input  wire [31:0] wdata,
  output wire        busy,
  output reg         done, err,
  output reg  [31:0] rdata,
  output reg         PSEL, PENABLE, PWRITE,
  output reg  [7:0]  PADDR,
  output reg  [31:0] PWDATA,
  input  wire        PREADY, PSLVERR,
  input  wire [31:0] PRDATA
);
  assign busy = PSEL;
  always @(posedge PCLK or negedge PRESETn)
    if (!PRESETn) begin
      PSEL <= 0; PENABLE <= 0; PWRITE <= 0; PADDR <= 0; PWDATA <= 0;
      done <= 0; err <= 0; rdata <= 0;
    end else begin
      done <= 0;
      // your three cases: idle, setup, access
    end
endmodule`, `module tb;
  reg PCLK = 0, PRESETn = 0, start = 0, write = 0;
  reg [7:0] addr = 0;
  reg [31:0] wdata = 0;
  wire busy, done, err, PSEL, PENABLE, PWRITE;
  wire [31:0] rdata, PWDATA;
  wire [7:0] PADDR;
  // completer: 16 words of memory, waits clocks of delay, error from address 40 on
  int waits = 0, w = 0, bad = 0;
  reg [31:0] mem [0:15];
  wire PREADY = PSEL && PENABLE && w == waits;
  wire PSLVERR = PREADY && PADDR[7:6] != 0;
  wire [31:0] PRDATA = PREADY ? mem[PADDR[5:2]] : 32'hDEAD_BEEF;
  reg p_sel = 0, p_en = 0, p_rdy = 0, p_wr = 0;
  reg [7:0] p_addr = 0;
  reg [31:0] p_data = 0;
  apb_requester dut (.*);
  always #5 PCLK = ~PCLK;
  always @(posedge PCLK) begin
    w <= (PSEL && PENABLE && !PREADY) ? w + 1 : 0;
    if (PREADY && PWRITE && !PSLVERR) mem[PADDR[5:2]] <= PWDATA;
    // protocol
    if (PENABLE && !PSEL) bad++;
    if (PENABLE && !p_sel) bad++;                                       // no setup phase
    if (p_sel && !p_en && !(PSEL && PENABLE)) bad++;                    // setup lasts one clock
    if (p_sel && p_en && !p_rdy && !(PSEL && PENABLE)) bad++;           // left too early
    if (p_sel && p_en && p_rdy && PENABLE) bad++;                       // stayed too long
    if (p_sel && !(p_en && p_rdy) && (PADDR != p_addr || PWRITE != p_wr || PWDATA != p_data)) bad++;
    p_sel <= PSEL; p_en <= PENABLE; p_rdy <= PREADY; p_wr <= PWRITE; p_addr <= PADDR; p_data <= PWDATA;
  end`, `  int clocks;
  task xfer(input w_, input [7:0] a, input [31:0] d);
    @(negedge PCLK);
    start = 1; write = w_; addr = a; wdata = d;
    @(negedge PCLK);
    start = 0; write = ~w_; addr = ~a; wdata = ~d;       // inputs may change now
    clocks = 0;
    while (!done && clocks < 30) begin
      @(negedge PCLK);
      clocks++;
    end
  endtask
  initial begin
    repeat (2) @(negedge PCLK);
    expect_eq("PSEL in reset", PSEL, 0);
    PRESETn = 1;
    for (int i = 0; i < 16; i++) begin
      waits = i % 4;
      xfer(1, 8'(4 * i), 32'h1000 + i);
      expect_eq("clocks of a write", clocks, 2 + waits);
      expect_eq("err of a write", err, 0);
      expect_eq("busy after done", busy, 0);
    end
    for (int i = 0; i < 16; i++) begin
      waits = (i / 2) % 5;
      xfer(0, 8'(4 * i), 0);
      expect_eq("clocks of a read", clocks, 2 + waits);
      expect_eq("rdata", rdata, 32'h1000 + i);
    end
    xfer(0, 8'h40, 0);
    expect_eq("err at address 40", err, 1);
    xfer(0, 8'h04, 0);
    expect_eq("err is gone again", err, 0);
    @(negedge PCLK) expect_eq("done lasts one clock", done, 0);
    expect_eq("violations of the protocol", bad, 0);`);

V(126, `// PREADY for a completer that needs WAITS extra clocks.
// In each access phase PREADY is 0 for exactly WAITS clocks, then 1.
module apb_waits #(parameter WAITS = 2) (
  input  wire PCLK, PRESETn, PSEL, PENABLE,
  output wire PREADY
);
  reg [3:0] cnt;
  always @(posedge PCLK or negedge PRESETn)
    if (!PRESETn) cnt <= 0;
    else          cnt <= cnt + 4'd1;
  assign PREADY = (cnt == WAITS);
endmodule`, `module tb;
  reg PCLK = 0, PRESETn = 0, PSEL = 0, PENABLE = 0;
  wire [2:0] rdy;
  int sel = 0;
  wire PREADY = rdy[sel];
  apb_waits #(.WAITS(0)) d0 (.PCLK(PCLK), .PRESETn(PRESETn), .PSEL(PSEL), .PENABLE(PENABLE), .PREADY(rdy[0]));
  apb_waits #(.WAITS(2)) d1 (.PCLK(PCLK), .PRESETn(PRESETn), .PSEL(PSEL), .PENABLE(PENABLE), .PREADY(rdy[1]));
  apb_waits #(.WAITS(5)) d2 (.PCLK(PCLK), .PRESETn(PRESETn), .PSEL(PSEL), .PENABLE(PENABLE), .PREADY(rdy[2]));
  always #5 PCLK = ~PCLK;`, `  // one transfer, returns the number of access clocks
  task automatic xfer(output int n);
    int last = 0;
    PSEL = 1; PENABLE = 0;
    @(negedge PCLK);
    PENABLE = 1;
    n = 0;
    while (!last) begin
      n++;
      #4 last = PREADY || n > 12;
      @(negedge PCLK);
    end
    PSEL = 0; PENABLE = 0;
  endtask
  initial begin
    int n, want;
    repeat (2) @(negedge PCLK);
    PRESETn = 1;
    for (int k = 0; k < 3; k++) begin
      sel = k;
      want = (k == 0) ? 1 : (k == 1) ? 3 : 6;
      for (int i = 0; i < 8; i++) begin
        xfer(n);                                   // every second one follows at once
        expect_eq("access clocks", n, want);
        if (i % 2) repeat (i) @(negedge PCLK);
      end
    end`);

V(127, `// Error response of the timer.
// Allowed: 00 CTRL, 04 LOAD, 08 COUNT (read only), 0C STATUS, 10 SCRATCH.
// bad = 1 for: address not a multiple of 4, no register there,
//              write to a read only register.
// PSLVERR = bad, but only in the last clock of a transfer. Otherwise 0.
module apb_err (
  input  wire       PSEL, PENABLE, PREADY, PWRITE,
  input  wire [7:0] PADDR,
  output wire       bad,
  output wire       PSLVERR
);
  assign bad     = PADDR > 8'h10;
  assign PSLVERR = bad;
endmodule`, `module tb;
  reg PSEL = 0, PENABLE = 0, PREADY = 0, PWRITE = 0;
  reg [7:0] PADDR = 0;
  wire bad, PSLVERR;
  apb_err dut (.*);`, `  initial begin
    for (int a = 0; a < 256; a++)
      for (int w = 0; w < 2; w++) begin
        int want;
        case (a)
          0, 4, 12, 16: want = 0;
          8:            want = w;
          default:      want = 1;
        endcase
        PADDR = 8'(a);
        PWRITE = 1'(w);
        for (int k = 0; k < 8; k++) begin
          {PSEL, PENABLE, PREADY} = 3'(k);
          #1;
          if (k == 7) expect_eq("bad", bad, want);
          expect_eq("PSLVERR", PSLVERR, (k == 7) ? want : 0);
        end
      end`);

/* ===== RTL ===== */
V(130, `// APB on one side, a slow memory on the other.
//   req     1 for one clock, in the setup phase. Address, direction and data
//           go straight from the bus to the memory.
//   ack     the memory answers with one clock of ack = 1, together with
//           m_rdata, in access clock 1, 2, 3, ...
//   Normal end: PREADY = 1 in the clock of ack, PRDATA = m_rdata.
//   Timeout:    no ack in access clocks 1 to 8. Then in clock 8
//               PREADY = 1, PSLVERR = 1, PRDATA = 0 and cancel = 1.
//               ack in clock 8 is still a normal end.
//   After cancel the memory sends no ack for this request.
module apb_bridge (
  input  wire        PCLK, PRESETn, PSEL, PENABLE,
  output wire        PREADY, PSLVERR,
  output wire [31:0] PRDATA,
  output wire        req, cancel,
  input  wire        ack,
  input  wire [31:0] m_rdata
);
  // Which clock of the access phase is this? Count it.
  assign req     = PSEL;
  assign PREADY  = ack;
  assign PRDATA  = m_rdata;
  assign PSLVERR = 1'b0;
  assign cancel  = 1'b0;
endmodule`, `module tb;
  reg PCLK = 0, PRESETn = 0, PSEL = 0, PENABLE = 0, ack = 0;
  reg [31:0] m_rdata = 0;
  wire PREADY, PSLVERR, req, cancel;
  wire [31:0] PRDATA;
  int reqs = 0, cancels = 0;
  apb_bridge dut (.*);
  always #5 PCLK = ~PCLK;
  always @(posedge PCLK) begin
    reqs    += int'(req);
    cancels += int'(cancel);
  end`, `  // ack in access clock k. k = 0: never
  task automatic xfer(input int k, input int gap);
    int n = 0, last = 0;
    PSEL = 1; PENABLE = 0; ack = 0;
    #1 expect_eq("req in the setup phase", req, 1);
    @(negedge PCLK);
    PENABLE = 1;
    while (!last) begin
      n++;
      ack = (n == k);
      m_rdata = 32'(100 * k + n);
      #1 last = PREADY || n > 12;
      if (last) begin
        expect_eq("length of the access phase", n, (k >= 1 && k <= 8) ? k : 8);
        expect_eq("PSLVERR", PSLVERR, (k >= 1 && k <= 8) ? 0 : 1);
        expect_eq("cancel", cancel, (k >= 1 && k <= 8) ? 0 : 1);
        expect_eq("PRDATA", PRDATA, (k >= 1 && k <= 8) ? 101 * k : 0);
      end
      @(negedge PCLK);
    end
    ack = 0;
    if (gap > 0) begin
      PSEL = 0; PENABLE = 0;
      #1 expect_eq("no req between transfers", req, 0);
      repeat (gap) @(negedge PCLK);
    end
  endtask
  initial begin
    repeat (2) @(negedge PCLK);
    PRESETn = 1;
    for (int k = 0; k <= 8; k++) xfer(k, 1);
    for (int k = 8; k >= 0; k--) xfer(k, 0);         // without a pause
    xfer(0, 0);
    xfer(3, 2);
    expect_eq("one req for each transfer", reqs, 20);
    expect_eq("one cancel for each timeout", cancels, 3);`);

V(131, `// Read path of the timer. Purely combinational.
// PRDATA is the selected register in an access phase that reads.
// Otherwise, and at addresses without a register, it is 0.
module timer_read (
  input  wire        PSEL, PENABLE, PWRITE,
  input  wire [7:0]  PADDR,
  input  wire [1:0]  ctrl,
  input  wire [31:0] load, count, scratch,
  input  wire        done,
  output reg  [31:0] PRDATA
);
  always @(*)
    if (PSEL && !PWRITE)
      case (PADDR)
        8'h00: PRDATA = ctrl;
        8'h04: PRDATA = load;
      endcase
endmodule`, `module tb;
  reg PSEL = 0, PENABLE = 0, PWRITE = 0, done = 0;
  reg [7:0] PADDR = 0;
  reg [1:0] ctrl = 0;
  reg [31:0] load = 0, count = 0, scratch = 0;
  wire [31:0] PRDATA;
  timer_read dut (.*);`, `  initial begin
    for (int i = 0; i < 1500; i++) begin
      int want;
      {PSEL, PENABLE, PWRITE} = ($urandom_range(3, 0) != 0) ? 3'b110 : 3'($urandom);
      PADDR = ($urandom_range(3, 0) != 0) ? 8'(4 * $urandom_range(5, 0)) : 8'($urandom);
      ctrl = 2'($urandom); done = 1'($urandom);
      load = $urandom; count = $urandom; scratch = $urandom;
      want = 0;
      if (PSEL && PENABLE && !PWRITE)
        case (PADDR)
          0:  want = int'({30'd0, ctrl});
          4:  want = load;
          8:  want = count;
          12: want = int'({31'd0, done});
          16: want = scratch;
        endcase
      #5 expect_eq("PRDATA", PRDATA, want);
    end`);

V(132, `// Write path of the timer. wr is 1 for one clock for each good write.
//  CTRL    00  bits 1:0, only if strb[0]
//  LOAD    04  32 bits, each byte only if its strb bit is 1
//  STATUS  0C  done: writing 1 to bit 0 clears it (strb[0] needed)
//  SCRATCH 10  like LOAD
// hw_done = 1 sets done. If set and clear come together, set wins.
module timer_write (
  input  wire        PCLK, PRESETn, wr, hw_done,
  input  wire [7:0]  addr,
  input  wire [31:0] wdata,
  input  wire [3:0]  strb,
  output reg  [1:0]  ctrl,
  output reg  [31:0] load, scratch,
  output reg         done
);
  always @(posedge PCLK or negedge PRESETn)
    if (!PRESETn) begin
      ctrl <= 0; load <= 0; scratch <= 0; done <= 0;
    end else begin
      if (hw_done) done <= 1;
      if (wr)
        case (addr)
          8'h00: ctrl    <= wdata[1:0];
          8'h04: load    <= wdata;
          8'h0C: done    <= wdata[0];
          8'h10: scratch <= wdata;
        endcase
    end
endmodule`, `module tb;
  reg PCLK = 0, PRESETn = 0, wr = 0, hw_done = 0;
  reg [7:0] addr = 0;
  reg [31:0] wdata = 0;
  reg [3:0] strb = 0;
  wire [1:0] ctrl;
  wire [31:0] load, scratch;
  wire done;
  reg [1:0] m_ctrl = 0;
  reg [31:0] m_load = 0, m_scr = 0;
  reg m_done = 0;
  timer_write dut (.*);
  always #5 PCLK = ~PCLK;
  function [31:0] merge(input [31:0] old, input [31:0] val, input [3:0] s);
    merge = old;
    for (int b = 0; b < 4; b++) if (s[b]) merge[8*b +: 8] = val[8*b +: 8];
  endfunction`, `  initial begin
    @(negedge PCLK);
    PRESETn = 1;
    for (int i = 0; i < 1000; i++) begin
      wr = ($urandom_range(3, 0) != 0);
      hw_done = ($urandom_range(3, 0) == 0);
      addr = 8'(4 * $urandom_range(5, 0));
      wdata = $urandom;
      strb = ($urandom_range(1, 0) != 0) ? 4'hF : 4'($urandom);
      if (wr && addr == 0 && strb[0]) m_ctrl = wdata[1:0];
      if (wr && addr == 4) m_load = merge(m_load, wdata, strb);
      if (wr && addr == 16) m_scr = merge(m_scr, wdata, strb);
      if (wr && addr == 12 && strb[0] && wdata[0]) m_done = 0;
      if (hw_done) m_done = 1;
      @(negedge PCLK);
      expect_eq("ctrl", ctrl, m_ctrl);
      expect_eq("load", load, m_load);
      expect_eq("scratch", scratch, m_scr);
      expect_eq("done", done, m_done);
    end`);

V(133, `// Protocol rules of APB as assertions. Count the failures of each rule.
module apb_check (
  input  logic        PCLK, PRESETn, PSEL, PENABLE, PWRITE, PREADY,
  input  logic [7:0]  PADDR,
  input  logic [31:0] PWDATA,
  input  logic [3:0]  PSTRB,
  output int          f1, f2, f3, f4, f5
);
  initial begin f1 = 0; f2 = 0; f3 = 0; f4 = 0; f5 = 0; end
  // 1. The clock after a setup phase (PSEL = 1, PENABLE = 0) is an access phase.
  // 2. After a setup phase, and after an access clock with PREADY = 0,
  //    PADDR and PWRITE are unchanged, and for a write PWDATA and PSTRB too.
  // 3. After an access clock with PREADY = 0 the access phase goes on.
  // 4. After an access clock with PREADY = 1, PENABLE is 0.
  // 5. In a read, PSTRB is 0 (whenever PSEL = 1).
endmodule`, `module tb;
  logic PCLK = 0, PRESETn = 0, PSEL = 0, PENABLE = 0, PWRITE = 0, PREADY = 0;
  logic [7:0] PADDR = 0;
  logic [31:0] PWDATA = 0;
  logic [3:0] PSTRB = 0;
  int f1, f2, f3, f4, f5, o1 = 0, o2 = 0, o3 = 0, o4 = 0, o5 = 0;
  apb_check dut (.*);
  always #5 PCLK = ~PCLK;
  task d(logic s, logic e, logic r, logic w = 1, int a = 4, int x = 9, int b = 15);
    PSEL = s; PENABLE = e; PREADY = r; PWRITE = w; PADDR = 8'(a); PWDATA = x; PSTRB = 4'(b);
    @(negedge PCLK);
  endtask
  // which rules failed since the last call? One bit for each rule.
  task look(string what, int want);
    int m;
    d(0, 0, 1);
    d(0, 0, 0);
    m = int'(f1 > o1) | (int'(f2 > o2) << 1) | (int'(f3 > o3) << 2) | (int'(f4 > o4) << 3) | (int'(f5 > o5) << 4);
    expect_eq(what, m, want);
    o1 = f1; o2 = f2; o3 = f3; o4 = f4; o5 = f5;
  endtask`, `  initial begin
    d(1, 0, 0); d(0, 0, 0);
    PRESETn = 1;
    d(0, 0, 0);                                                           look("reset", 0);
    d(1, 0, 0); d(1, 1, 1);                                               look("write without waits", 0);
    d(1, 0, 1); d(1, 1, 0); d(1, 1, 0); d(1, 1, 1);                       look("write with two waits", 0);
    d(1, 0, 0, 0, 8, 1, 0); d(1, 1, 0, 0, 8, 2, 0); d(1, 1, 1, 0, 8, 3, 0); look("read, PWDATA does not matter", 0);
    d(1, 0, 0); d(1, 1, 1); d(1, 0, 0, 1, 8); d(1, 1, 1, 1, 8);           look("two writes without a pause", 0);
    d(1, 0, 0); d(1, 0, 0); d(1, 1, 1);                                   look("setup takes two clocks", 1);
    d(1, 0, 0); d(0, 0, 0);                                               look("no access phase", 1);
    d(1, 0, 0); d(1, 1, 1, 1, 8);                                         look("address changes after setup", 2);
    d(1, 0, 0); d(1, 1, 0); d(1, 1, 1, 1, 4, 10);                         look("data changes while waiting", 2);
    d(1, 0, 0); d(1, 1, 0); d(1, 1, 1, 1, 4, 9, 7);                       look("strobe changes while waiting", 2);
    d(1, 0, 0); d(1, 1, 0); d(0, 0, 0);                                   look("given up while waiting", 4);
    d(1, 0, 0); d(1, 1, 0); d(1, 0, 0); d(1, 1, 1);                       look("PENABLE drops while waiting", 4);
    d(1, 0, 0); d(1, 1, 1); d(1, 1, 1);                                   look("PENABLE stays after the end", 8);
    d(1, 0, 0, 0, 8, 1, 3); d(1, 1, 1, 0, 8, 1, 3);                       look("strobes in a read", 16);`, true);

/* ===== UVM: interface, item, agent ===== */
const IF = `interface apb_if (input logic PCLK, PRESETn);
  logic        PSEL = 0, PENABLE = 0, PWRITE = 0;
  logic [7:0]  PADDR = 0;
  logic [31:0] PWDATA = 0;
  logic [3:0]  PSTRB = 0;
  logic [31:0] PRDATA;
  logic        PREADY, PSLVERR;
endinterface
`;
const ITEMF = `  rand bit        write;
  rand bit [7:0]  addr;
  rand bit [31:0] data;        // write data
  rand bit [3:0]  strb;        // bytes to write
  bit [31:0]      rdata;       // answer of the timer
  bit             slverr;
  int             waits;       // clocks with PREADY = 0
`;
const C2S = `  function string convert2string();
    return write ? $sformatf("W %h = %h strb %b err %0d", addr, data, strb, slverr)
                 : $sformatf("R %h = %h err %0d", addr, rdata, slverr);
  endfunction
`;
const ITEM = O('apb_item', 'uvm_sequence_item', ITEMF + `  constraint c_strb { write ? strb != 0 : strb == 0; }
  constraint c_addr { addr dist {0 := 4, 4 := 4, 8 := 3, 12 := 4, 16 := 4, 20 := 1, 6 := 1}; }
` + C2S);
const DRIVER = C('apb_driver', 'uvm_driver #(apb_item)', `  virtual apb_if vif;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  task run_phase(uvm_phase phase);
    wait (vif.PRESETn);
    @(posedge vif.PCLK);
    forever begin
      seq_item_port.get_next_item(req);
      vif.PSEL    <= 1;                          // setup
      vif.PADDR   <= req.addr;
      vif.PWRITE  <= req.write;
      vif.PWDATA  <= req.data;
      vif.PSTRB   <= req.strb;
      @(posedge vif.PCLK);
      vif.PENABLE <= 1;                          // access
      do @(posedge vif.PCLK); while (!vif.PREADY);
      req.rdata   = vif.PRDATA;
      req.slverr  = vif.PSLVERR;
      vif.PSEL    <= 0;
      vif.PENABLE <= 0;
      seq_item_port.item_done();
    end
  endtask
`);
const MONITOR = C('apb_monitor', 'uvm_monitor', `  virtual apb_if vif;
  uvm_analysis_port #(apb_item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  task run_phase(uvm_phase phase);
    apb_item it;
    int w = 0;
    forever begin
      @(posedge vif.PCLK);
      if (!vif.PRESETn || !vif.PSEL || !vif.PENABLE) w = 0;
      else if (!vif.PREADY) w++;
      else begin
        it = apb_item::type_id::create("it");
        it.write  = vif.PWRITE;
        it.addr   = vif.PADDR;
        it.data   = vif.PWDATA;
        it.strb   = vif.PSTRB;
        it.rdata  = vif.PRDATA;
        it.slverr = vif.PSLVERR;
        it.waits  = w;
        w = 0;
        ap.write(it);
      end
    end
  endtask
`);
const CLK = `  logic PCLK = 0, PRESETn = 0;
  always #5 PCLK = ~PCLK;
  initial #32 PRESETn = 1;
`;
const HOOK = (i, w = 0) => `  apb_timer #(.WAITS(${w})) dut (.PCLK(PCLK), .PRESETn(PRESETn), .PSEL(${i}.PSEL), .PENABLE(${i}.PENABLE),
    .PWRITE(${i}.PWRITE), .PADDR(${i}.PADDR), .PWDATA(${i}.PWDATA), .PSTRB(${i}.PSTRB),
    .PRDATA(${i}.PRDATA), .PREADY(${i}.PREADY), .PSLVERR(${i}.PSLVERR), .irq());
`;
const withDut = n => { const t = TASK11[n]; t.tb = t.tb.replace('\npackage chk_pkg;', '\n// The timer: my version of the RTL from last week\n' + TIMER + '\npackage chk_pkg;'); };

U(134, PK('', O('apb_item', 'uvm_sequence_item', ITEMF + `  int             legal_pct = 80;   // percent of items at an address with a register
  // 1. A read has strb = 0. A write has at least one strobe.
  // 2. legal_pct percent of the items: addr is 00, 04, 08, 0C or 10.
  //    All others: addr is something else, but still a multiple of 4.
  // 3. Two items are equal if write, addr and slverr are equal, and
  //    for a write: strb, and data in the bytes with a strobe
  //    for a read:  rdata, but only without an error
  //    waits never matters.
  function bit do_compare(uvm_object rhs, uvm_comparer comparer);
    return super.do_compare(rhs, comparer);
  endfunction
` + C2S)), ind(C('test', 'uvm_test', `  function int legal(int pct);
    apb_item it = apb_item::type_id::create("it");
    int n = 0;
    it.legal_pct = pct;
    for (int i = 0; i < 200; i++) begin
      if (!it.randomize()) return -1;
      if (it.write != (it.strb != 0)) return -2;
      if (it.addr[1:0] != 0) return -3;
      n += int'(it.addr <= 8'h10);
    end
    return n;
  endfunction
  function apb_item mk(bit w, int a, int d, int s, int r, bit e);
    apb_item t = apb_item::type_id::create("t");
    t.write = w; t.addr = 8'(a); t.data = d; t.strb = 4'(s); t.rdata = r; t.slverr = e;
    t.waits = $urandom_range(9, 0);
    return t;
  endfunction
  function int same(apb_item x, apb_item y);
    return int'(x.compare(y));
  endfunction
  task run_phase(uvm_phase phase);
    int lo = legal(30), hi = legal(90);
    expect_eq("strobes and alignment", int'(lo >= 0 && hi >= 0), 1);
    expect_eq("about 30 percent legal", int'(lo > 32 && lo < 90), 1);
    expect_eq("about 90 percent legal", int'(hi > 158 && hi < 197), 1);
    expect_eq("all legal at 100", legal(100), 200);
    expect_eq("equal writes", same(mk(1, 4, 'h1234, 15, 0, 0), mk(1, 4, 'h1234, 15, 7, 0)), 1);
    expect_eq("other data", same(mk(1, 4, 'h1234, 15, 0, 0), mk(1, 4, 'h1235, 15, 0, 0)), 0);
    expect_eq("other data in a byte without strobe", same(mk(1, 4, 'h1234, 2, 0, 0), mk(1, 4, 'h12FF, 2, 0, 0)), 1);
    expect_eq("other strobe", same(mk(1, 4, 'h1234, 1, 0, 0), mk(1, 4, 'h1234, 3, 0, 0)), 0);
    expect_eq("read with other rdata", same(mk(0, 4, 0, 0, 5, 0), mk(0, 4, 0, 0, 6, 0)), 0);
    expect_eq("failed read with other rdata", same(mk(0, 32, 0, 0, 5, 1), mk(0, 32, 0, 0, 6, 1)), 1);
    expect_eq("one with error, one without", same(mk(0, 4, 0, 0, 5, 1), mk(0, 4, 0, 0, 5, 0)), 0);
    expect_eq("read against write", same(mk(0, 4, 5, 0, 5, 0), mk(1, 4, 5, 0, 5, 0)), 0);
    expect_eq("other address", same(mk(0, 4, 0, 0, 5, 0), mk(0, 16, 0, 0, 5, 0)), 0);
  endtask
`)), `    expect_eq("checks that ran", checks, 13);`);

U(135, PK(IF, ITEM + '\n' + C('apb_driver', 'uvm_driver #(apb_item)', `  virtual apb_if vif;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  // Setup, access, wait for PREADY. Put PRDATA and PSLVERR into req.
  // The next item follows without an idle clock.
  task run_phase(uvm_phase phase);
    wait (vif.PRESETn);
    @(posedge vif.PCLK);
    forever begin
      seq_item_port.get_next_item(req);
      vif.PSEL    <= 1;
      vif.PENABLE <= 1;
      @(posedge vif.PCLK);
      seq_item_port.item_done();
    end
  endtask
`)), `${ind(O('mix_seq', 'uvm_sequence #(apb_item)', `  int wrong = 0;
  task xfer(bit w, int a, int d, int want, bit err);
    req = apb_item::type_id::create("req");
    start_item(req);
    req.write = w; req.addr = 8'(a); req.data = d; req.strb = w ? 4'hF : 4'h0;
    finish_item(req);
    if (req.slverr != err || (!w && !err && req.rdata != want)) wrong++;
  endtask
  task body();
    for (int i = 0; i < 10; i++) begin
      xfer(1, 16, 1000 + i, 0, 0);
      xfer(1, 4, 7 * i, 0, 0);
      xfer(0, 16, 0, 1000 + i, 0);
      xfer(0, 4, 0, 7 * i, 0);
      xfer(0, 32, 0, 0, 1);
    end
  endtask
`))}
${ind(C('test', 'uvm_test', `  apb_driver drv;
  uvm_sequencer #(apb_item) sqr;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = apb_driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
  task run_phase(uvm_phase phase);
    mix_seq s = mix_seq::type_id::create("s");
    phase.raise_objection(this);
    s.start(sqr);
    expect_eq("wrong answers", s.wrong, 0);
    #20 phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("transfers", xfers, 50);
    expect_eq("violations of the protocol", bad, 0);
    expect_eq("clocks from first to last transfer", last - first + 1, 50 * 4);
    expect_eq("PSEL at the end", int'(bif.PSEL), 0);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.drv", "vif", bif);
`, CLK + `  apb_if bif (PCLK, PRESETn);
${HOOK('bif', 2)}  int xfers = 0, bad = 0, n = 0, first = -1, last = 0;
  logic s = 0, e = 0, r = 0;
  logic [44:0] p = 0;
  wire [44:0] now = {bif.PWRITE, bif.PADDR, bif.PWDATA, bif.PSTRB};
  always @(posedge PCLK) begin
    n++;
    if (bif.PSEL && first < 0) first = n;
    if (bif.PSEL && bif.PENABLE && bif.PREADY) begin xfers++; last = n; end
    if (bif.PENABLE && !s) bad++;
    if (s && !(e && r) && (!bif.PSEL || !bif.PENABLE || now != p)) bad++;
    if (s && e && r && bif.PENABLE) bad++;
    s = bif.PSEL; e = bif.PENABLE; r = bif.PREADY; p = now;
  end
`); withDut(135);

U(136, PK(IF, ITEM + '\n' + C('apb_monitor', 'uvm_monitor', `  virtual apb_if vif;
  uvm_analysis_port #(apb_item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
    if (!uvm_config_db#(virtual apb_if)::get(this, "", "vif", vif))
      \`uvm_fatal("NOVIF", "no virtual interface")
  endfunction
  // One item for each finished transfer, with all fields and waits.
  // Nothing during reset.
  task run_phase(uvm_phase phase);
    apb_item it;
    forever begin
      @(posedge vif.PCLK);
      if (vif.PSEL) begin
        it = apb_item::type_id::create("it");
        it.addr = vif.PADDR;
        ap.write(it);
      end
    end
  endtask
`)), `${ind(C('store', 'uvm_subscriber #(apb_item)', `  apb_item q[$];
  function void write(apb_item t);
    q.push_back(t);
  endfunction
`))}
${ind(C('test', 'uvm_test', `  apb_monitor mon;
  store st;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    mon = apb_monitor::type_id::create("mon", this);
    st = store::type_id::create("st", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    mon.ap.connect(st.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    phase.raise_objection(this);
    #2000 phase.drop_objection(this);
  endtask
  function void check_phase(uvm_phase phase);
    expect_eq("transfers seen", st.q.size(), 12);
    foreach (st.q[i]) if (i < 12) begin
      expect_eq("addr", int'(st.q[i].addr), 4 * i);
      expect_eq("write", int'(st.q[i].write), i % 2);
      if (i % 2) expect_eq("data", int'(st.q[i].data), 100 + i);
      else       expect_eq("rdata", int'(st.q[i].rdata), 200 + i);
      expect_eq("strb", int'(st.q[i].strb), (i % 2) ? i : 0);
      expect_eq("slverr", int'(st.q[i].slverr), int'(i % 5 == 4));
      expect_eq("waits", st.q[i].waits, i % 4);
    end
  endfunction
`))}`, `    expect_eq("checks that ran", checks, 73);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.mon", "vif", bif);
`, CLK + `  apb_if bif (PCLK, PRESETn);
  initial begin
    bif.PREADY = 1; bif.PSLVERR = 0; bif.PRDATA = 0;
    bif.PSEL <= 1; bif.PENABLE <= 1;                 // nonsense during reset
    repeat (2) @(posedge PCLK);
    bif.PSEL <= 0; bif.PENABLE <= 0;
    repeat (3) @(posedge PCLK);
    for (int i = 0; i < 12; i++) begin
      bif.PSEL <= 1; bif.PENABLE <= 0; bif.PWRITE <= 1'(i); bif.PADDR <= 8'(4 * i);
      bif.PWDATA <= 100 + i; bif.PSTRB <= (i % 2) ? 4'(i) : 4'd0;
      bif.PRDATA <= 32'hBAD; bif.PSLVERR <= 0; bif.PREADY <= 1'(i / 2);   // any value is allowed here
      @(posedge PCLK);
      bif.PENABLE <= 1; bif.PREADY <= (i % 4 == 0);
      for (int k = 1; k <= i % 4; k++) begin
        if (k == 1) begin bif.PRDATA <= 32'hBAD; end
        @(posedge PCLK);
        bif.PREADY <= (k == i % 4);
        if (k == i % 4) begin bif.PRDATA <= 200 + i; bif.PSLVERR <= (i % 5 == 4); end
      end
      if (i % 4 == 0) begin bif.PRDATA <= 200 + i; bif.PSLVERR <= (i % 5 == 4); end
      @(posedge PCLK);
      if (i % 3 == 0) begin
        bif.PSEL <= 0; bif.PENABLE <= 0;
        repeat (2) @(posedge PCLK);
      end
    end
    bif.PSEL <= 0; bif.PENABLE <= 0;
  end
`);

const BASESEQ = O('apb_base_seq', 'uvm_sequence #(apb_item)', `  task wr(bit [7:0] a, bit [31:0] d);
    req = apb_item::type_id::create("req");
    start_item(req);
    req.write = 1; req.addr = a; req.data = d; req.strb = 4'hF;
    finish_item(req);
  endtask
  task rd(bit [7:0] a, output bit [31:0] d);
    req = apb_item::type_id::create("req");
    start_item(req);
    req.write = 0; req.addr = a; req.data = 0; req.strb = 0;
    finish_item(req);
    d = req.rdata;
  endtask
`);
U(137, PK('', ITEM + '\n' + BASESEQ + '\n' + O('timer_seq', 'apb_base_seq', `  bit [31:0] load = 20;
  int max_polls = 50;
  int polls;                   // result: number of STATUS reads
  bit timed_out;               // result: done never came
  // 1. Write LOAD (04), then start the timer: CTRL (00) = 1.
  // 2. Read STATUS (0C) until bit 0 is 1, at most max_polls times.
  // 3. Stop the timer: CTRL = 0. Then clear done, but only if it came.
  task body();
  endtask
`)), `${ind(C('driver', 'uvm_driver #(apb_item)', `  // A model of the timer instead of pins. One transfer takes 2 clocks.
  bit [31:0] load, count;
  bit en, done, dead = 0;
  string log = "";
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      repeat (2) begin
        #10;
        if (en && !dead) begin
          if (count == 0) begin done = 1; count = load; end
          else count--;
        end
      end
      if (req.write) begin
        log = {log, $sformatf("W%0h=%0d ", req.addr, req.data)};
        case (req.addr)
          0:  en = req.data[0];
          4:  begin load = req.data; count = req.data; end
          12: if (req.data[0]) done = 0;
        endcase
      end else req.rdata = (req.addr == 12) ? 32'(done) : (req.addr == 0) ? 32'(en) : load;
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
    timer_seq s = timer_seq::type_id::create("s");
    phase.raise_objection(this);
    s.start(sqr);
    expect_eq("order of the writes", int'(drv.log == "W4=20 W0=1 W0=0 Wc=1 "), 1);
    expect_eq("polls for LOAD = 20", s.polls, 11);
    expect_eq("timed_out", int'(s.timed_out), 0);
    expect_eq("done is cleared", int'(drv.done), 0);
    s.load = 6;
    drv.log = "";
    s.start(sqr);
    expect_eq("polls for LOAD = 6", s.polls, 4);
    expect_eq("order with LOAD = 6", int'(drv.log == "W4=6 W0=1 W0=0 Wc=1 "), 1);
    drv.dead = 1;
    drv.log = "";
    s.max_polls = 7;
    s.start(sqr);
    expect_eq("dead timer: timed_out", int'(s.timed_out), 1);
    expect_eq("dead timer: polls", s.polls, 7);
    expect_eq("dead timer: stopped, nothing to clear", int'(drv.log == "W4=6 W0=1 W0=0 "), 1);
    drv.dead = 0;
    s.start(sqr);
    expect_eq("timed_out is 0 again", int'(s.timed_out), 0);
    phase.drop_objection(this);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 10);`);

const CFG = O('apb_cfg', 'uvm_object', `  virtual apb_if vif;
  uvm_active_passive_enum is_active = UVM_ACTIVE;
  int max_waits = 16;          // the monitor complains about more
`);
U(138, PK(IF, ITEM + '\n' + CFG + '\n' + C('apb_driver', 'uvm_driver #(apb_item)', `  apb_cfg cfg;                 // set by the agent
`) + '\n' + C('apb_monitor', 'uvm_monitor', `  apb_cfg cfg;                 // set by the agent
  uvm_analysis_port #(apb_item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
  endfunction
`) + '\n' + C('apb_agent', 'uvm_agent', `  apb_cfg     cfg;
  apb_driver  drv;
  apb_monitor mon;
  uvm_sequencer #(apb_item) sqr;
  uvm_analysis_port #(apb_item) ap;
  // 1. Fetch cfg from the config_db (name "cfg"). Without it: \`uvm_fatal, ID "NOCFG".
  // 2. cfg.is_active decides about drv and sqr. mon and ap always exist.
  // 3. Hand cfg to drv and mon. Connect everything.
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap  = new("ap", this);
    mon = apb_monitor::type_id::create("mon", this);
    drv = apb_driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
`)), `${ind(C('store', 'uvm_subscriber #(apb_item)', `  int n = 0;
  function void write(apb_item t);
    n++;
  endfunction
`))}
${ind(C('test', 'uvm_test', `  apb_agent a, b;
  apb_cfg ca, cb;
  store st;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ca = apb_cfg::type_id::create("ca");
    cb = apb_cfg::type_id::create("cb");
    cb.is_active = UVM_PASSIVE;
    cb.max_waits = 3;
    void'(uvm_config_db#(virtual apb_if)::get(this, "", "vif_a", ca.vif));
    void'(uvm_config_db#(virtual apb_if)::get(this, "", "vif_b", cb.vif));
    uvm_config_db#(apb_cfg)::set(this, "a", "cfg", ca);
    uvm_config_db#(apb_cfg)::set(this, "b", "cfg", cb);
    a = apb_agent::type_id::create("a", this);
    b = apb_agent::type_id::create("b", this);
    st = store::type_id::create("st", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    a.ap.connect(st.analysis_export);
    b.ap.connect(st.analysis_export);
  endfunction
  task run_phase(uvm_phase phase);
    apb_item it = apb_item::type_id::create("it");
    expect_eq("a has a driver", int'(a.drv != null), 1);
    expect_eq("a has a sequencer", int'(a.sqr != null), 1);
    expect_eq("driver and sequencer are connected", int'(a.drv != null && a.drv.seq_item_port.size() == 1), 1);
    expect_eq("b has no driver", int'(b.drv == null), 1);
    expect_eq("b has no sequencer", int'(b.sqr == null), 1);
    expect_eq("cfg of a.drv", int'(a.drv != null && a.drv.cfg == ca), 1);
    expect_eq("cfg of a.mon", int'(a.mon.cfg == ca), 1);
    expect_eq("cfg of b.mon", int'(b.mon.cfg == cb), 1);
    expect_eq("b sees its own interface", int'(b.mon.cfg != null && b.mon.cfg.vif != null && b.mon.cfg.vif.PADDR == 8'h22), 1);
    a.mon.ap.write(it);
    b.mon.ap.write(it);
    b.mon.ap.write(it);
    expect_eq("items through the ports of the agents", st.n, 3);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 10);`, `    ib.PADDR = 8'h22;
    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top", "vif_a", ia);
    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top", "vif_b", ib);
`, CLK + `  apb_if ia (PCLK, PRESETn);
  apb_if ib (PCLK, PRESETn);
`);

/* ===== Environment ===== */
const EXP = O('apb_exp', 'uvm_object', `  // what the predictor expects as the answer to one transfer
  bit [31:0] rdata;
  bit        slverr;
  bit        check_data;       // 0: rdata cannot be predicted
`);
const SBBODY = `  uvm_analysis_imp_exp #(apb_exp, apb_scoreboard)  exp_i;
  uvm_analysis_imp_act #(apb_item, apb_scoreboard) act_i;
  apb_exp  eq[$];
  apb_item aq[$];
  int hits = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    exp_i = new("exp_i", this);
    act_i = new("act_i", this);
  endfunction
`;
const DECL = `  \`uvm_analysis_imp_decl(_exp)
  \`uvm_analysis_imp_decl(_act)
`;
const SBTEST = C('test', 'uvm_test', `  apb_scoreboard sb, late;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    sb = apb_scoreboard::type_id::create("sb", this);
    late = apb_scoreboard::type_id::create("late", this);
  endfunction
  function apb_item act(bit w, int r, bit e);
    apb_item t = apb_item::type_id::create("t");
    t.write = w; t.rdata = r; t.slverr = e;
    return t;
  endfunction
  function apb_exp exp_of(int r, bit e, bit c);
    apb_exp t = apb_exp::type_id::create("t");
    t.rdata = r; t.slverr = e; t.check_data = c;
    return t;
  endfunction
  function int count(string id);
    uvm_report_server s = uvm_report_server::get_server();
    return s.get_id_count(id);
  endfunction
  task run_phase(uvm_phase phase);
    sb.write_exp(exp_of(5, 0, 1));  sb.write_act(act(0, 5, 0));        // good read
    sb.write_act(act(0, 6, 0));     sb.write_exp(exp_of(6, 0, 1));     // the other way round
    sb.write_exp(exp_of(0, 0, 0));  sb.write_act(act(0, 99, 0));       // cannot be predicted
    sb.write_act(act(1, 77, 0));    sb.write_exp(exp_of(0, 0, 1));     // write: rdata does not matter
    sb.write_exp(exp_of(3, 1, 1));  sb.write_act(act(0, 0, 1));        // error: rdata does not matter
    expect_eq("hits", sb.hits, 5);
    expect_eq("no complaint so far", count("SB_DATA") + count("SB_ERR"), 0);
    sb.write_exp(exp_of(8, 0, 1));  sb.write_act(act(0, 9, 0));
    expect_eq("SB_DATA", count("SB_DATA"), 1);
    sb.write_exp(exp_of(8, 0, 1));  sb.write_act(act(0, 8, 1));
    sb.write_act(act(1, 0, 0));     sb.write_exp(exp_of(0, 1, 1));
    expect_eq("SB_ERR", count("SB_ERR"), 2);
    expect_eq("hits stay", sb.hits, 5);
    late.write_act(act(0, 1, 0));   late.write_act(act(0, 2, 0));
    late.write_exp(exp_of(1, 0, 1));
    expect_eq("in order after a delay", late.hits, 1);
  endtask
  function void report_phase(uvm_phase phase);
    expect_eq("SB_LEFT from the one with a rest", count("SB_LEFT"), 1);
  endfunction
`);
U(140, `package my_pkg;
  import uvm_pkg::*;
${DECL}
${ind(ITEM + '\n' + EXP + '\n' + C('apb_scoreboard', 'uvm_scoreboard', SBBODY + `  // Predictor and monitor write in the same time step. Nobody knows who is first.
  function void write_exp(apb_exp t);
    eq.push_back(t);
  endfunction
  function void write_act(apb_item t);
    apb_exp e = eq.pop_front();
    if (t.rdata != e.rdata) \`uvm_error("SB_DATA", t.convert2string())
    else hits++;
  endfunction
  // 1. Compare as soon as both queues have something, whoever came first.
  // 2. slverr differs: \`uvm_error "SB_ERR", and no further check.
  // 3. rdata differs: \`uvm_error "SB_DATA". Only for reads without an error
  //    and with check_data = 1. Everything else is a hit.
  // 4. One "SB_LEFT" at the end if one of the queues is not empty.
`))}endpackage`, ind(SBTEST), `    expect_eq("checks that ran", checks, 7);`);

const PREDHEAD = `  uvm_analysis_port #(apb_exp) ap;
  bit [1:0]  ctrl;
  bit [31:0] load, scratch;
  bit        was_on;           // the timer has been enabled at some time
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap = new("ap", this);
  endfunction
`;
U(141, PK('', ITEM + '\n' + EXP + '\n' + C('apb_predictor', 'uvm_subscriber #(apb_item)', PREDHEAD + `  // For each transfer: send one apb_exp, then update the model.
  // 1. slverr: address not 00, 04, 08, 0C, 10, or write to COUNT (08).
  //    Such a transfer changes nothing.
  // 2. Writes use strb: CTRL bits 1:0 with strb[0], LOAD and SCRATCH by bytes.
  // 3. Reads: CTRL, LOAD, SCRATCH always. As long as the timer has never been
  //    enabled, COUNT = LOAD and STATUS = 0. After that: check_data = 0 for both.
  function void write(apb_item t);
    apb_exp e = apb_exp::type_id::create("e");
    e.check_data = 1;
    if (t.write) scratch = t.data;
    e.rdata = scratch;
    ap.write(e);
  endfunction
`)), `${ind(C('store', 'uvm_subscriber #(apb_exp)', `  apb_exp last;
  int n = 0;
  function void write(apb_exp t);
    last = t;
    n++;
  endfunction
`))}
${ind(C('test', 'uvm_test', `  apb_predictor p;
  store st;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    p = apb_predictor::type_id::create("p", this);
    st = store::type_id::create("st", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    p.ap.connect(st.analysis_export);
  endfunction
  function void x(bit w, int a, int d = 0, int s = 15);
    apb_item t = apb_item::type_id::create("t");
    t.write = w; t.addr = 8'(a); t.data = d; t.strb = w ? 4'(s) : 4'd0;
    t.rdata = 'h5A5A;                    // the model must not look at this
    p.write(t);
  endfunction
  function void rd(string what, int a, int want);
    x(0, a);
    expect_eq({what, ", check_data"}, int'(st.last.check_data), 1);
    expect_eq({what, ", slverr"}, int'(st.last.slverr), 0);
    expect_eq(what, int'(st.last.rdata), want);
  endfunction
  function void err(string what, bit w, int a);
    x(w, a, 'hFFFF);
    expect_eq(what, int'(st.last.slverr), 1);
  endfunction
  task run_phase(uvm_phase phase);
    rd("SCRATCH after reset", 16, 0);
    x(1, 16, 'h11223344);
    rd("SCRATCH", 16, 'h11223344);
    x(1, 16, 'hAABBCCDD, 4'b0101);
    rd("SCRATCH with strobes", 16, 'h11BB33DD);
    x(1, 4, 500);
    rd("LOAD", 4, 500);
    rd("COUNT before the start", 8, 500);
    rd("STATUS before the start", 12, 0);
    err("write to COUNT", 1, 8);
    err("no register at 14", 0, 'h14);
    err("not aligned", 1, 'h11);
    rd("SCRATCH is unchanged", 16, 'h11BB33DD);
    x(1, 0, 'hFF, 4'b1110);
    rd("CTRL without strb[0]", 0, 0);
    x(1, 0, 'hFF);
    rd("CTRL has two bits", 0, 3);
    x(0, 8);  expect_eq("COUNT cannot be predicted", int'(st.last.check_data), 0);
    x(0, 12); expect_eq("STATUS cannot be predicted", int'(st.last.check_data), 0);
    x(1, 0, 0);
    rd("CTRL off", 0, 0);
    x(0, 12); expect_eq("STATUS stays unknown", int'(st.last.check_data), 0);
    rd("LOAD at the end", 4, 500);
    expect_eq("one apb_exp for each transfer", st.n, 23);
  endtask
`))}`, `    expect_eq("checks that ran", checks, 40);`);

const COVHEAD = `  int xfer[6][2];              // rows: CTRL, LOAD, COUNT, STATUS, SCRATCH, other. Columns: read, write
  int waits[3];                // 0, 1 to 3, 4 or more
`;
U(142, PK('', ITEM + '\n' + C('apb_cov', 'uvm_subscriber #(apb_item)', COVHEAD + `  // 1. Count every item once in xfer and once in waits.
  function void write(apb_item t);
    xfer[0][0]++;
  endfunction
  // 2. Bins with at least one hit, in percent of all 15 bins, rounded down.
  function int percent();
    return 0;
  endfunction
  // 3. The names of the empty bins, separated by one blank, in this order:
  //    "CTRL.r CTRL.w LOAD.r ... other.w w0 w1 w4". Nothing at the end.
  function string holes();
    return "";
  endfunction
`)), ind(C('test', 'uvm_test', `  apb_cov c;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    c = apb_cov::type_id::create("c", this);
  endfunction
  function void s(bit w, int a, int n);
    apb_item t = apb_item::type_id::create("t");
    t.write = w; t.addr = 8'(a); t.waits = n;
    c.write(t);
  endfunction
  task run_phase(uvm_phase phase);
    expect_eq("percent at the start", c.percent(), 0);
    s(0, 0, 0); s(0, 0, 0);
    expect_eq("CTRL.r and w0", c.percent(), 13);
    s(1, 'h10, 1); s(1, 'h10, 3);
    expect_eq("SCRATCH.w", c.xfer[4][1], 2);
    expect_eq("waits 1 to 3", c.waits[1], 2);
    s(0, 'h14, 0); s(0, 6, 0);
    expect_eq("other.r", c.xfer[5][0], 2);
    expect_eq("five bins", c.percent(), 33);
    s(1, 0, 0); s(0, 4, 0); s(1, 4, 0); s(0, 8, 9); s(0, 12, 4); s(1, 12, 0); s(0, 16, 0);
    \`uvm_info("HOLES", c.holes(), UVM_LOW)
    expect_eq("holes", int'(c.holes() == "COUNT.w other.w"), 1);
    s(1, 8, 0); s(1, 200, 0);
    expect_eq("all bins", c.percent(), 100);
    expect_eq("no holes", int'(c.holes() == ""), 1);
  endtask
`)), `    expect_eq("checks that ran", checks, 9);`);

/* my versions of the parts, for the last day */
const SBGOOD = C('apb_scoreboard', 'uvm_scoreboard', SBBODY + `  function void write_exp(apb_exp t);
    eq.push_back(t);
    look();
  endfunction
  function void write_act(apb_item t);
    aq.push_back(t);
    look();
  endfunction
  function void look();
    while (eq.size() > 0 && aq.size() > 0) begin
      apb_exp  e = eq.pop_front();
      apb_item a = aq.pop_front();
      if (a.slverr != e.slverr) \`uvm_error("SB_ERR", a.convert2string())
      else if (!a.write && !e.slverr && e.check_data && a.rdata != e.rdata)
        \`uvm_error("SB_DATA", $sformatf("%s, expected %h", a.convert2string(), e.rdata))
      else hits++;
    end
  endfunction
  function void check_phase(uvm_phase phase);
    if (eq.size() + aq.size() > 0) \`uvm_error("SB_LEFT", "items without a partner")
  endfunction
`);
const PREDGOOD = C('apb_predictor', 'uvm_subscriber #(apb_item)', PREDHEAD + `  function bit [31:0] merge(bit [31:0] old, apb_item t);
    merge = old;
    for (int b = 0; b < 4; b++) if (t.strb[b]) merge[8*b +: 8] = t.data[8*b +: 8];
  endfunction
  function void write(apb_item t);
    apb_exp e = apb_exp::type_id::create("e");
    e.slverr = t.addr[1:0] != 0 || t.addr > 8'h10 || (t.write && t.addr == 8'h08);
    e.check_data = 1;
    case (t.addr)
      8'h00:   e.rdata = 32'(ctrl);
      8'h04:   e.rdata = load;
      8'h08:   begin e.rdata = load; e.check_data = !was_on; end
      8'h0C:   begin e.rdata = 0;    e.check_data = !was_on; end
      default: e.rdata = scratch;
    endcase
    if (t.write && !e.slverr)
      case (t.addr)
        8'h00: if (t.strb[0]) begin ctrl = t.data[1:0]; was_on |= ctrl[0]; end
        8'h04: load = merge(load, t);
        8'h10: scratch = merge(scratch, t);
        default: ;
      endcase
    ap.write(e);
  endfunction
`);
const COVGOOD = C('apb_cov', 'uvm_subscriber #(apb_item)', COVHEAD + `  function void write(apb_item t);
    int r = (t.addr[1:0] == 0 && t.addr <= 8'h10) ? int'(t.addr) / 4 : 5;
    xfer[r][t.write]++;
    waits[t.waits == 0 ? 0 : t.waits < 4 ? 1 : 2]++;
  endfunction
  function int percent();
    int n = 0;
    foreach (xfer[i, j]) n += int'(xfer[i][j] > 0);
    foreach (waits[i]) n += int'(waits[i] > 0);
    return n * 100 / 15;
  endfunction
`);
const AGENT = C('apb_agent', 'uvm_agent', `  apb_driver  drv;
  apb_monitor mon;
  uvm_sequencer #(apb_item) sqr;
  uvm_analysis_port #(apb_item) ap;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ap  = new("ap", this);
    mon = apb_monitor::type_id::create("mon", this);
    drv = apb_driver::type_id::create("drv", this);
    sqr = new("sqr", this);
  endfunction
  function void connect_phase(uvm_phase phase);
    mon.ap.connect(ap);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
`);
U(143, IF + `
package my_pkg;
  import uvm_pkg::*;
${DECL}
  // ---------- parts of the last days, in my version ----------
` + ind([ITEM, EXP, DRIVER, MONITOR, AGENT, PREDGOOD, SBGOOD, COVGOOD, O('random_seq', 'uvm_sequence #(apb_item)', `  int n = 200;
  task body();
    repeat (n) begin
      req = apb_item::type_id::create("req");
      start_item(req);
      if (!req.randomize()) \`uvm_error("RND", "randomize failed")
      finish_item(req);
    end
  endtask
`)].join('\n')) + `
  // ---------- your part ----------
` + ind(C('apb_env', 'uvm_env', `  apb_agent      agt;
  apb_predictor  pred;
  apb_scoreboard sb;
  apb_cov        cov;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    agt  = apb_agent::type_id::create("agt", this);
    pred = apb_predictor::type_id::create("pred", this);
    sb   = apb_scoreboard::type_id::create("sb", this);
    cov  = apb_cov::type_id::create("cov", this);
  endfunction
  // 1. Four connections: the agent to predictor, scoreboard and coverage,
  //    the predictor to the scoreboard.
`) + '\n' + C('base_test', 'uvm_test', `  // 2. Create the env with the name "env". Run a random_seq (from the factory)
  //    on the sequencer of the agent, with an objection.
  // 3. After the sequence wait 50 ns, so that the last item arrives everywhere.
  apb_env env;
  // 4. "PASS" only with 0 UVM_ERROR, 0 UVM_FATAL and at least 100 hits.
  function string verdict();
    return "PASS";
  endfunction
`)) + 'endpackage', ind(C('test', 'base_test', `  function void report_phase(uvm_phase phase);
    super.report_phase(phase);
    if (env == null) begin
      \`uvm_error("NOENV", "base_test has no env")
      return;
    end
    \`uvm_info("COV", $sformatf("coverage %0d percent, hits %0d", env.cov.percent(), env.sb.hits), UVM_LOW)
    expect_eq("transfers checked", env.sb.hits, 200);
    expect_eq("coverage of registers at least 80 percent", int'(env.cov.percent() >= 80), 1);
    expect_eq("verdict of a good run", int'(verdict() == "PASS"), 1);
    env.sb.hits = 0;
    expect_eq("verdict if nothing was checked", int'(verdict() == "FAIL"), 1);
    env.sb.hits = 200;
    \`uvm_error("PLANTED", "this error is part of the check")
    expect_eq("verdict after an error", int'(verdict() == "FAIL"), 1);
  endfunction
`)), `    expect_eq("transfers at the pins", xfers, 200);
    expect_eq("checks that ran", checks, 6);`, `    uvm_config_db#(virtual apb_if)::set(null, "uvm_test_top.env.agt.*", "vif", bif);
`, CLK + `  apb_if bif (PCLK, PRESETn);
${HOOK('bif', 1)}  int xfers = 0;
  always @(posedge PCLK) if (PRESETn && bif.PSEL && bif.PENABLE && bif.PREADY) xfers++;
`); withDut(143);
/* for the test scripts and for the lessons */
TASK11.src = {TIMER, IF, ITEM, ITEMF, C2S, EXP, DRIVER, MONITOR, AGENT, BASESEQ, SBGOOD, PREDGOOD, COVGOOD, CLK, HOOK, O, PK, C};
}
