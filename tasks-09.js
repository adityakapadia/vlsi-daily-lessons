// Tasks for June (Days 104 to 123), for chapters-09.js and chapters-10.js. sv: 'c' marks a C task: the checker goes below the solution, in one file.
const TASK9 = {};
{
const U = (n, ...x) => { TASK9[n] = uvmTask(...x); }, C = UC, P = UP;
const O = (name, base, body) => `class ${name} extends ${base};\n  \`uvm_object_utils(${name})\n  function new(string name = "${name}");\n    super.new(name);\n  endfunction\n${body}endclass\n`;
const K = (n, design, body, top = '') => { TASK9[n] = {design, sv: 'c', tb: `/* checker: paste this below your code, in the same file */
#include <stdio.h>
#include <string.h>

static int checks = 0, errors = 0;
static void expect_eq(const char *what, long got, long want) {
  checks++;
  if (got != want && ++errors <= 5)
    printf("ERROR %s: got %ld, expected %ld\\n", what, got, want);
}
${top}
int main(void) {
${body}
  printf("RESULT %s checks=%d errors=%d\\n", errors ? "FAIL" : "PASS", checks, errors);
  return errors != 0;
}`}; };

K(104, `#include <stddef.h>

/* 1. Exchange the two values. */
void swap(int *a, int *b) {
}

/* 2. Length of a string, with a moving pointer. No strlen, no index. */
size_t my_strlen(const char *s) {
  return 0;
}

/* 3. Largest value of a[0] to a[n-1]. Store its first index in *pos.
      Return 0 if all is well, -1 if a, max or pos is NULL or n is 0. */
int find_max(const int *a, size_t n, int *max, size_t *pos) {
  return -1;
}`, `  int x = 3, y = -8, m = 0;
  size_t p = 99;
  int a[] = {4, 9, -2, 9, 1}, neg[] = {-7, -3, -5};
  swap(&x, &y);
  expect_eq("swap x", x, -8);
  expect_eq("swap y", y, 3);
  swap(&x, &x);
  expect_eq("swap with itself", x, -8);
  expect_eq("length of empty string", (long)my_strlen(""), 0);
  expect_eq("length of verilog", (long)my_strlen("verilog"), 7);
  expect_eq("find_max return", find_max(a, 5, &m, &p), 0);
  expect_eq("max", m, 9);
  expect_eq("first position", (long)p, 1);
  expect_eq("return for negative values", find_max(neg, 3, &m, &p), 0);
  expect_eq("max of negative values", m, -3);
  expect_eq("position", (long)p, 1);
  expect_eq("NULL array", find_max(NULL, 3, &m, &p), -1);
  expect_eq("n is 0", find_max(a, 0, &m, &p), -1);
  expect_eq("NULL result", find_max(a, 5, NULL, &p), -1);`);

K(105, `#include <stdint.h>

/* 1. Number of ones in x. */
int count_ones(uint32_t x) {
  return 0;
}

/* 2. 1 if x is a power of two, otherwise 0. Without a loop. */
int is_pow2(uint32_t x) {
  return 0;
}

/* 3. Replace the bits [msb:lsb] of reg by the low bits of val.
      All other bits stay. 0 <= lsb <= msb <= 31. */
uint32_t set_field(uint32_t reg, int msb, int lsb, uint32_t val) {
  return reg;
}

/* 4. Reverse the order of the 8 bits: 0x01 becomes 0x80. */
uint8_t reverse8(uint8_t x) {
  return x;
}`, `  int i;
  expect_eq("ones in 0", count_ones(0), 0);
  expect_eq("ones in 0xF0F00001", count_ones(0xF0F00001u), 9);
  expect_eq("ones in 0xFFFFFFFF", count_ones(0xFFFFFFFFu), 32);
  expect_eq("is_pow2(0)", is_pow2(0), 0);
  for (i = 0; i < 32; i++) expect_eq("is_pow2(1 << i)", is_pow2(1u << i), 1);
  for (i = 2; i < 32; i++) expect_eq("is_pow2((1 << i) + 1)", is_pow2((1u << i) + 1u), 0);
  expect_eq("set_field 15:8", set_field(0x12345678u, 15, 8, 0xAB), 0x1234AB78L);
  expect_eq("set_field, val too wide", set_field(0, 7, 4, 0xFF), 0xF0);
  expect_eq("set_field clears old ones", set_field(0xFFFFFFFFu, 3, 0, 0), 0xFFFFFFF0L);
  expect_eq("set_field one bit", set_field(0, 31, 31, 1), 0x80000000L);
  expect_eq("set_field all 32 bits", set_field(0xFFFFFFFFu, 31, 0, 0x5A5A5A5Au), 0x5A5A5A5AL);
  expect_eq("reverse8(0x01)", reverse8(0x01), 0x80);
  expect_eq("reverse8(0xD2)", reverse8(0xD2), 0x4B);
  for (i = 0; i < 256; i += 15) expect_eq("reverse twice", reverse8(reverse8((uint8_t)i)), i);`);

K(106, `#include <stddef.h>

/* 1. Reverse the string in place. */
void reverse(char *s) {
}

/* 2. a is sorted. Keep each value once, at the front of a.
      Return how many values are left. One pass, no second array. */
size_t unique_sorted(int *a, size_t n) {
  return n;
}

/* 3. 1 if both words use the same letters equally often. Letters a to z. */
int is_anagram(const char *a, const char *b) {
  return 0;
}

/* 4. Second largest different value. Return -1 if there is none,
      otherwise 0 and the value in *out. One pass. */
int second_max(const int *a, size_t n, int *out) {
  return -1;
}`, `  char s1[] = "uvm", s2[] = "gate", s3[] = "", s4[] = "x";
  int a[] = {1, 1, 2, 5, 5, 5, 9}, one[] = {4}, same[] = {3, 3, 3};
  int b[] = {7, 2, 9, 9, 8}, c[] = {-5, -9, -1}, r = 0;
  reverse(s1); reverse(s2); reverse(s3); reverse(s4);
  expect_eq("reverse uvm", strcmp(s1, "mvu"), 0);
  expect_eq("reverse gate", strcmp(s2, "etag"), 0);
  expect_eq("reverse empty string", strcmp(s3, ""), 0);
  expect_eq("reverse one letter", strcmp(s4, "x"), 0);
  expect_eq("unique count", (long)unique_sorted(a, 7), 4);
  expect_eq("a[0]", a[0], 1);
  expect_eq("a[1]", a[1], 2);
  expect_eq("a[2]", a[2], 5);
  expect_eq("a[3]", a[3], 9);
  expect_eq("unique of one", (long)unique_sorted(one, 1), 1);
  expect_eq("unique of none", (long)unique_sorted(one, 0), 0);
  expect_eq("listen, silent", is_anagram("listen", "silent"), 1);
  expect_eq("aab, abb", is_anagram("aab", "abb"), 0);
  expect_eq("ab, abc", is_anagram("ab", "abc"), 0);
  expect_eq("second_max return", second_max(b, 5, &r), 0);
  expect_eq("second_max", r, 8);
  expect_eq("second_max negative", second_max(c, 3, &r), 0);
  expect_eq("second_max of -5 -9 -1", r, -5);
  expect_eq("all equal", second_max(same, 3, &r), -1);`);

K(109, `#include <stdint.h>

struct packet {
  uint8_t  type;     /* 0 to 15 */
  uint16_t len;      /* 0 to 4095 */
  uint8_t  prio;     /* 0 to 7 */
  uint8_t  last;     /* 0 or 1 */
};

/* The packet on a 32 bit bus:
     31:28 type | 27:16 len | 15:13 prio | 12 last | 11:0 zero
   Use shifts and masks. Values that are too large must not
   touch the neighbouring fields. */

uint32_t pack(const struct packet *p) {
  return 0;
}

void unpack(uint32_t w, struct packet *p) {
}

/* Bytes that a struct needs for a member of the given size if
   "used" bytes are already taken: round used up to a multiple of
   align (1, 2, 4 or 8), then add size. */
unsigned place(unsigned used, unsigned size, unsigned align) {
  return used + size;
}`, `  struct packet p = {0xA, 0x123, 5, 1}, q = {0, 0, 0, 0}, big = {0x10, 0x1FFF, 9, 2};
  unsigned u = 0;
  expect_eq("pack", pack(&p), 0xA123B000L);
  expect_eq("pack cuts large values", pack(&big), 0x0FFF2000L);
  unpack(0xA123B000u, &q);
  expect_eq("type", q.type, 0xA);
  expect_eq("len", q.len, 0x123);
  expect_eq("prio", q.prio, 5);
  expect_eq("last", q.last, 1);
  unpack(0x0FFF0FFFu, &q);
  expect_eq("type 0", q.type, 0);
  expect_eq("len 4095", q.len, 4095);
  expect_eq("prio 0", q.prio, 0);
  expect_eq("last 0", q.last, 0);
  u = place(u, 1, 1);
  expect_eq("after a char", u, 1);
  u = place(u, 4, 4);
  expect_eq("then an int", u, 8);
  u = place(u, 2, 2);
  expect_eq("then a short", u, 10);
  u = place(u, 8, 8);
  expect_eq("then a double", u, 24);
  struct { char c; int i; short s; double d; } real;
  expect_eq("the same as sizeof here", u, (long)sizeof real);`);

K(110, `#include <stdint.h>

/* A timer block, as the hardware shows it to the software. */
struct timer_regs {
  volatile uint32_t ctrl;     /* bit 0: enable, bit 1: clear */
  volatile uint32_t status;   /* bit 0: done, bit 7: error */
  volatile uint32_t count;
};

/* 1. Set enable. All other bits of ctrl stay as they are. */
void timer_enable(struct timer_regs *t) {
  t->ctrl = 1;
}

/* 2. Read status at most max times.
      Return 0 when done is 1, -2 when error is 1 (error wins),
      -1 when neither came within max reads. */
int timer_wait(const struct timer_regs *t, int max) {
  return -1;
}

/* 3. Return 1, 2, 3, ... on each call. After 5 start again at 1.
      No global variable. */
int next_id(void) {
  int id = 0;
  id++;
  return id;
}`, `  struct timer_regs t = {0xF0, 0, 0};
  int i;
  timer_enable(&t);
  expect_eq("enable keeps the other bits", t.ctrl, 0xF1);
  timer_enable(&t);
  expect_eq("enable twice", t.ctrl, 0xF1);
  expect_eq("nothing happens", timer_wait(&t, 10), -1);
  t.status = 1;
  expect_eq("done", timer_wait(&t, 10), 0);
  expect_eq("max is 0", timer_wait(&t, 0), -1);
  t.status = 0x80;
  expect_eq("error", timer_wait(&t, 10), -2);
  t.status = 0x81;
  expect_eq("done and error", timer_wait(&t, 10), -2);
  t.status = 0x7E;
  expect_eq("other bits do not matter", timer_wait(&t, 3), -1);
  for (i = 0; i < 12; i++) expect_eq("next_id", next_id(), i % 5 + 1);`);

K(111, `#include <stddef.h>

struct node {
  int value;
  struct node *next;
};

/* 1. Turn the list around. Return the new head. No new nodes. */
struct node *reverse_list(struct node *head) {
  return head;
}

/* 2. The middle node, in one pass. For an even length the second
      of the two middle nodes. NULL for an empty list. */
struct node *middle(struct node *head) {
  return head;
}

/* 3. 1 if the list runs in a circle, otherwise 0. */
int has_loop(const struct node *head) {
  return 0;
}

/* 4. Insert n into an ascending list. Return the head. */
struct node *insert_sorted(struct node *head, struct node *n) {
  return head;
}`, `  struct node n[6], x = {25, NULL}, lo = {1, NULL}, hi = {99, NULL};
  struct node *h;
  int i;
  build(n, 5);
  h = reverse_list(&n[0]);
  expect_eq("reversed", digits(h), 54321);
  expect_eq("reverse of an empty list", reverse_list(NULL) == NULL, 1);
  build(n, 1);
  expect_eq("reverse of one node", digits(reverse_list(&n[0])), 1);
  build(n, 5);
  expect_eq("middle of 5", middle(&n[0]) ? middle(&n[0])->value : -1, 3);
  build(n, 6);
  expect_eq("middle of 6", middle(&n[0]) ? middle(&n[0])->value : -1, 4);
  expect_eq("middle of none", middle(NULL) == NULL, 1);
  expect_eq("no loop", has_loop(&n[0]), 0);
  expect_eq("empty list has no loop", has_loop(NULL), 0);
  n[5].next = &n[2];
  expect_eq("loop", has_loop(&n[0]), 1);
  n[5].next = &n[5];
  expect_eq("loop of one node", has_loop(&n[0]), 1);
  build(n, 4);
  for (i = 0; i < 4; i++) n[i].value *= 10;
  h = insert_sorted(&n[0], &x);
  expect_eq("in the middle", n[1].next == &x && x.next == &n[2], 1);
  h = insert_sorted(h, &lo);
  expect_eq("at the front", h == &lo && lo.next == &n[0], 1);
  h = insert_sorted(h, &hi);
  expect_eq("at the end", n[3].next == &hi && hi.next == NULL, 1);
  expect_eq("into an empty list", (hi.next = NULL, insert_sorted(NULL, &hi)) == &hi, 1);`, `
static void build(struct node *n, int len) {
  int i;
  for (i = 0; i < len; i++) {
    n[i].value = i + 1;
    n[i].next = (i < len - 1) ? &n[i + 1] : NULL;
  }
}
static long digits(const struct node *h) {      /* 1 -> 2 -> 3 becomes 123 */
  long d = 0;
  int guard = 0;
  while (h && guard++ < 9) {
    d = 10 * d + h->value;
    h = h->next;
  }
  return d;
}
`);

/* ===== Digital and SystemVerilog ===== */
const VTB = (head, body) => `\`timescale 1ns/1ps\n${head}\n  int checks = 0, errors = 0;\n  function void expect_eq(string what, int got, int want);\n    checks++;\n    if (got != want) begin\n      errors++;\n      if (errors <= 5) $display("ERROR t=%0t %s: got %0d, expected %0d", $time, what, got, want);\n    end\n  endfunction\n${body}\n    ${RES}\n    $finish;\n  end\nendmodule`;
TASK9[117] = {sv: false, design: `// Divide the clock by 3. The output is high exactly half of the time.
// Period of clk: 10 ns. Then clk_out: 15 ns high, 15 ns low.
// Reset (active low, asynchronous): clk_out is 0.
module div3_clk (
  input  wire clk, rst_n,
  output wire clk_out
);
  reg [1:0] cnt;
  always @(posedge clk or negedge rst_n)
    if (!rst_n)          cnt <= 2'd0;
    else if (cnt == 2'd2) cnt <= 2'd0;
    else                 cnt <= cnt + 2'd1;

  assign clk_out = (cnt == 2'd1);     // only 10 ns high
endmodule`, tb: VTB(`module tb;
  reg clk = 0, rst_n = 0;
  wire clk_out;
  realtime rise = 0, fall = 0;
  int edges = 0;
  div3_clk dut (.clk(clk), .rst_n(rst_n), .clk_out(clk_out));
  always #5 clk = ~clk;`, `  always @(posedge clk_out) begin
    if (edges > 0) begin
      expect_eq("period in ns", int'($realtime - rise), 30);
      expect_eq("low time in ns", int'($realtime - fall), 15);
    end
    rise = $realtime;
    edges++;
  end
  always @(negedge clk_out)
    if (edges > 0) begin
      expect_eq("high time in ns", int'($realtime - rise), 15);
      fall = $realtime;
    end
  initial begin
    #22 expect_eq("clk_out in reset", clk_out, 0);
    rst_n = 1;
    #601 rst_n = 0;
    #1 expect_eq("clk_out right after reset", clk_out, 0);
    expect_eq("number of rising edges", int'(edges >= 19 && edges <= 21), 1);`)};

TASK9[118] = {sv: true, design: `package revision_pkg;

  // 1. Five numbers: each 5 to 40, strictly ascending,
  //    their sum is 100, exactly three of them are even.
  class five;
    rand int v[5];
  endclass

  // 2. a and b are sorted ascending. Return one sorted queue with all
  //    values. a and b must not change. Do not call sort().
  typedef int queue_t[$];
  function automatic queue_t merge(queue_t a, queue_t b);
    queue_t r;
    return r;
  endfunction

endpackage`, tb: VTB(`module automatic tb;
  import revision_pkg::*;`, `  initial begin
    five f = new;
    queue_t a = '{1, 4, 4, 9}, b = '{0, 4, 12, 13, 20}, e, m;
    int seen[int];
    int want[9] = '{0, 1, 4, 4, 4, 9, 12, 13, 20};
    for (int k = 0; k < 40; k++) begin
      int s = 0, ev = 0, good = 1;
      expect_eq("randomize", f.randomize(), 1);
      foreach (f.v[i]) begin
        s += f.v[i];
        ev += int'(f.v[i] % 2 == 0);
        if (f.v[i] < 5 || f.v[i] > 40) good = 0;
        if (i > 0) if (f.v[i] <= f.v[i-1]) good = 0;
      end
      expect_eq("range and order", good, 1);
      expect_eq("sum", s, 100);
      expect_eq("even numbers", ev, 3);
      seen[f.v[4]] = 1;
    end
    expect_eq("different results", int'(seen.size() > 3), 1);
    m = merge(a, b);
    expect_eq("size of the merged queue", m.size(), 9);
    foreach (want[i]) expect_eq("merged value", (i < m.size()) ? m[i] : -1, want[i]);
    expect_eq("a is unchanged", a.size(), 4);
    m = merge(e, b);
    expect_eq("merge with an empty queue", m.size(), 5);
    m = merge(a, e);
    expect_eq("merge with an empty queue", m.size(), 4);`)};

/* ===== UVM revision ===== */
U(119, P(C('base_drv', 'uvm_component', `  int n = 0;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    void'(uvm_config_db#(int)::get(this, "", "n", n));
  endfunction
  virtual function string kind();
    return "base";
  endfunction
`) + '\n' + C('fast_drv', 'base_drv', `  virtual function string kind();
    return "fast";
  endfunction
`) + '\n' + C('env', 'uvm_env', `  base_drv d0, d1;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    d0 = base_drv::type_id::create("d0", this);
    d1 = new("d1", this);
  endfunction
`) + `
// Wanted: d0 stays a base_drv, d1 becomes a fast_drv, both get n = 7.
// There are three mistakes in this package. Nothing reports an error.
` + C('fast_test', 'uvm_test', `  env e;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    base_drv::type_id::set_inst_override(fast_drv::get_type(), "d1", this);
    uvm_config_db#(int unsigned)::set(this, "e.d*", "n", 7);
    e = env::type_id::create("e", this);
  endfunction
`)), ind(C('test', 'fast_test', `  task run_phase(uvm_phase phase);
    expect_eq("d0 is a base_drv", int'(e.d0.kind() == "base"), 1);
    expect_eq("d1 is a fast_drv", int'(e.d1.kind() == "fast"), 1);
    expect_eq("n of d0", e.d0.n, 7);
    expect_eq("n of d1", e.d1.n, 7);
    expect_eq("full name of d1", int'(e.d1.get_full_name() == "uvm_test_top.e.d1"), 1);
  endtask
`)), `    expect_eq("checks that ran", checks, 5);`);

U(120, P(O('item', 'uvm_sequence_item', `  rand bit       wr;
  rand bit [3:0] addr;
  rand bit [7:0] data;         // for a read, the driver puts the result here
`) + '\n' + C('driver', 'uvm_driver #(item)', `  bit [7:0] mem[16];
  int items = 0;
  task run_phase(uvm_phase phase);
    forever begin
      seq_item_port.get_next_item(req);
      #10;
      items++;
      if (req.wr) mem[req.addr] = req.data;
      // 1. A read must give mem[req.addr] back to the sequence.
      seq_item_port.item_done();
    end
  endtask
`) + '\n' + O('add_seq', 'uvm_sequence #(item)', `  bit [3:0] addr;
  bit [7:0] inc;
  bit [7:0] old;               // value before the addition
  // 2. Read addr, store the value in old, write old + inc.
  // 3. Many add_seq run at the same time. Nobody may come between
  //    the read and the write of one add_seq: use lock and unlock.
  task body();
  endtask
`)), ind(C('test', 'uvm_test', `  driver drv;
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
    add_seq s[8];
    phase.raise_objection(this);
    foreach (drv.mem[i]) drv.mem[i] = 8'(i);
    foreach (s[i]) begin
      s[i] = add_seq::type_id::create($sformatf("s%0d", i));
      s[i].addr = (i < 6) ? 4'd5 : 4'(i + 4);
      s[i].inc = 8'(i + 1);
    end
    s[6].start(sqr);
    expect_eq("old value at address 10", int'(s[6].old), 10);
    expect_eq("new value at address 10", int'(drv.mem[10]), 17);
    for (int i = 0; i < 6; i++) begin
      automatic int k = i;
      fork s[k].start(sqr); join_none
    end
    wait fork;
    expect_eq("six additions at address 5", int'(drv.mem[5]), 5 + 21);
    expect_eq("address 6 is untouched", int'(drv.mem[6]), 6);
    s[7].start(sqr);
    expect_eq("the sequencer is free again", int'(drv.mem[11]), 19);
    expect_eq("items at the driver", drv.items, 16);
    phase.drop_objection(this);
  endtask
`)), `    expect_eq("checks that ran", checks, 6);`);

U(121, `package my_pkg;
  import uvm_pkg::*;
  \`uvm_analysis_imp_decl(_req)
  \`uvm_analysis_imp_decl(_rsp)

${ind(O('item', 'uvm_sequence_item', `  int       id;
  bit [7:0] data;
`) + '\n' + C('scoreboard', 'uvm_scoreboard', `  uvm_analysis_imp_req #(item, scoreboard) req_i;
  uvm_analysis_imp_rsp #(item, scoreboard) rsp_i;
  int hits = 0;
  // Different ids may overtake each other. Within one id the order stays.
  // 1. Choose the right data structure. This queue is wrong.
  item expected[$];
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    req_i = new("req_i", this);
    rsp_i = new("rsp_i", this);
  endfunction
  function void write_req(item t);
    expected.push_back(t);
  endfunction
  // 2. \`uvm_error "SB_ID"    nothing is expected for this id
  //    \`uvm_error "SB_DATA"  wrong data for this id
  //    otherwise count a hit
  function void write_rsp(item t);
    item e = expected.pop_front();
    if (e == null || e.id != t.id) \`uvm_error("SB_ID", "wrong id")
    else if (e.data != t.data) \`uvm_error("SB_DATA", "wrong data")
    else hits++;
  endfunction
  // 3. At the end: one "SB_LOST" for each id that still expects something
`))}endpackage`, ind(C('test', 'uvm_test', `  scoreboard ok, bad;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    ok  = scoreboard::type_id::create("ok", this);
    bad = scoreboard::type_id::create("bad", this);
  endfunction
  function item mk(int id, int d);
    item t = item::type_id::create("t");
    t.id = id;
    t.data = 8'(d);
    return t;
  endfunction
  task run_phase(uvm_phase phase);
    ok.write_req(mk(1, 10)); ok.write_req(mk(2, 20)); ok.write_req(mk(1, 11)); ok.write_req(mk(7, 70));
    ok.write_rsp(mk(7, 70)); ok.write_rsp(mk(1, 10)); ok.write_rsp(mk(1, 11)); ok.write_rsp(mk(2, 20));
    bad.write_req(mk(1, 10)); bad.write_req(mk(1, 11)); bad.write_req(mk(2, 20));
    bad.write_req(mk(3, 30)); bad.write_req(mk(3, 31)); bad.write_req(mk(4, 40)); bad.write_req(mk(5, 50));
    bad.write_rsp(mk(1, 11));            // order within id 1 is wrong
    bad.write_rsp(mk(1, 10));
    bad.write_rsp(mk(2, 20));
    bad.write_rsp(mk(2, 20));            // came twice
    bad.write_rsp(mk(9, 90));            // never requested
  endtask                                // ids 3, 4 and 5 never answer
  function void report_phase(uvm_phase phase);
    uvm_report_server s = uvm_report_server::get_server();
    expect_eq("hits of ok", ok.hits, 4);
    expect_eq("hits of bad", bad.hits, 1);
    expect_eq("SB_DATA errors", s.get_id_count("SB_DATA"), 2);
    expect_eq("SB_ID errors", s.get_id_count("SB_ID"), 2);
    expect_eq("SB_LOST errors", s.get_id_count("SB_LOST"), 3);
  endfunction
`)), `    expect_eq("checks that ran", checks, 5);`);

U(122, P(O('item', 'uvm_sequence_item', `  bit wr, rd;
  int level;                   // words in the FIFO, 0 to 8
`) + `
// A coverage collector by hand, to see what a covergroup does.
// Rows: level 0, 1 to 7, 8. Columns: only wr, only rd, both.
` + C('fifo_cov', 'uvm_subscriber #(item)', `  int at_least = 2;            // a bin counts as covered from this many hits
  int hits[3][3];
  // 1. Count the item in the right bin. Ignore it if wr and rd are 0.
  //    A level outside 0 to 8: \`uvm_error with ID "COV_LEVEL", no hit.
  function void write(item t);
    hits[0][0]++;
  endfunction
  // 2. Covered bins in percent, rounded down: 0 to 100.
  function int percent();
    return 0;
  endfunction
`)), ind(C('test', 'uvm_test', `  fifo_cov cov;
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    cov = fifo_cov::type_id::create("cov", this);
  endfunction
  function void send(bit wr, bit rd, int level, int n);
    repeat (n) begin
      item t = item::type_id::create("t");
      t.wr = wr; t.rd = rd; t.level = level;
      cov.write(t);
    end
  endfunction
  task run_phase(uvm_phase phase);
    uvm_report_server s = uvm_report_server::get_server();
    expect_eq("percent at the start", cov.percent(), 0);
    send(1, 0, 0, 2);
    expect_eq("one bin covered", cov.percent(), 11);
    send(0, 1, 0, 1);
    expect_eq("one hit is not enough", cov.percent(), 11);
    send(0, 0, 4, 5);
    expect_eq("idle items do not count", cov.percent(), 11);
    send(1, 0, 1, 1); send(1, 0, 7, 1);
    expect_eq("levels 1 and 7 share a bin", cov.hits[1][0], 2);
    send(1, 1, 8, 3);
    expect_eq("both at level 8", cov.hits[2][2], 3);
    expect_eq("three bins covered", cov.percent(), 33);
    send(1, 0, 9, 1); send(0, 1, -1, 1);
    expect_eq("COV_LEVEL errors", s.get_id_count("COV_LEVEL"), 2);
    send(0, 1, 0, 1); send(1, 1, 0, 2); send(0, 1, 3, 2); send(1, 1, 5, 2); send(1, 0, 8, 2); send(0, 1, 8, 2);
    expect_eq("everything covered", cov.percent(), 100);
    cov.at_least = 3;
    expect_eq("with at_least = 3", cov.percent(), 11);
  endtask
`)), `    expect_eq("checks that ran", checks, 10);`);
}
