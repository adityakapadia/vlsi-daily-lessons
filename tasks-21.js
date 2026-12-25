// Tasks for December (Days 234 to 256), for chapters-21.js and chapters-22.js
const TASK21 = {};
{
const V = (n, design, head, body, sv = false) => { TASK21[n] = {design, tb: svTB(head, body), sv}; };
const PY = (n, ...x) => { TASK21[n] = pyTask(...x); };
const K = (n, design, body, top = '') => { TASK21[n] = {design, sv: 'c', tb: `/* checker: paste this below your code, in the same file */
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

V(234, `// The largest and the second largest value of a stream. 30 minutes.
//   - a value counts only if valid = 1
//   - equal values count once: after 9, 9, 4 the result is 9 and 4
//   - have1 = 1 as soon as there is a largest value, have2 for the second
//   - clear = 1: forget everything (stronger than valid)
//   - all outputs come out of flip-flops
module top2 (
  input  logic       clk, rst_n, clear, valid,
  input  logic [7:0] data,
  output logic [7:0] max1, max2,
  output logic       have1, have2
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, clear = 0, valid = 0;
  logic [7:0] data = 0, max1, max2;
  logic have1, have2;
  int m1, m2, v;
  top2 dut (.*);
  always #5 clk = ~clk;
  task give(int d, logic va = 1);
    data = d[7:0]; valid = va;
    @(negedge clk);
    valid = 0;
  endtask
  task look(string what, int a, int b);     // -1: nothing there yet
    expect_eq({what, ": have1"}, int'(have1), int'(a >= 0));
    expect_eq({what, ": have2"}, int'(have2), int'(b >= 0));
    if (a >= 0) expect_eq({what, ": largest"}, int'(max1), a);
    if (b >= 0) expect_eq({what, ": second"}, int'(max2), b);
  endtask`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1; @(negedge clk);
    look("after reset", -1, -1);
    give(0);           look("the value 0 counts too", 0, -1);
    give(0);           look("0 twice", 0, -1);
    give(5);           look("0 becomes the second", 5, 0);
    give(3);           look("between the two", 5, 3);
    give(9, 0);        look("valid = 0", 5, 3);
    give(9);           look("a new largest one", 9, 5);
    give(9);           look("the largest again", 9, 5);
    give(5);           look("the second again", 9, 5);
    give(1);           look("a small one", 9, 5);
    clear = 1; give(200); clear = 0;
    look("clear is stronger", -1, -1);
    give(5); give(0); look("0 as the second", 5, 0);
    clear = 1; @(negedge clk); clear = 0;
    give(255); give(254); look("large values", 255, 254);
    clear = 1; @(negedge clk); clear = 0;
    m1 = -1; m2 = -1;
    for (int i = 0; i < 300; i++) begin
      if (i % 25 == 0) begin clear = 1; @(negedge clk); clear = 0; m1 = -1; m2 = -1; end
      v = int'($urandom_range(0, 40)) * 6;
      give(v);
      if (v > m1) begin m2 = m1; m1 = v; end
      else if (v < m1 && v > m2) m2 = v;
      look("random", m1, m2);
    end`);

V(235, `package sv_pkg;
  typedef int int_q [$];

  // 1. All values that occur more than once, each of them once, ascending.
  function automatic int_q repeated(int_q q);
    int_q r;
    return r;
  endfunction

  // 2. 1 if the text reads the same from behind. Upper and lower case are equal,
  //    spaces do not count: "Never odd or even" is one.
  function automatic bit palindrome(string s);
    return 0;
  endfunction

  // 3. Turn the order of the four bytes round: 11223344 becomes 44332211. Try it in one line.
  function automatic bit [31:0] swap_bytes(bit [31:0] x);
    return x;
  endfunction

  // 4. Number of positions in which a and b differ.
  function automatic int distance(bit [31:0] a, bit [31:0] b);
    return 0;
  endfunction
endpackage`, `module tb;
  import sv_pkg::*;
  int_q r;`, `  initial begin
    r = repeated('{5, 3, 9, 3, 5, 5, 1});
    expect_eq("two values occur more than once", r.size(), 2);
    if (r.size() == 2) begin
      expect_eq("smaller one first", r[0], 3);
      expect_eq("then the larger one", r[1], 5);
    end
    r = repeated('{1, 2, 3});
    expect_eq("all different", r.size(), 0);
    r = repeated('{});
    expect_eq("empty queue", r.size(), 0);
    r = repeated('{8, 7, 8, 0, 0});
    expect_eq("the value 0", r.size(), 2);
    if (r.size() == 2) expect_eq("0 before 8", r[0], 0);
    expect_eq("abba", int'(palindrome("abba")), 1);
    expect_eq("abca", int'(palindrome("abca")), 0);
    expect_eq("Never odd or even", int'(palindrome("Never odd or even")), 1);
    expect_eq("one letter", int'(palindrome("x")), 1);
    expect_eq("empty text", int'(palindrome("")), 1);
    expect_eq("ab", int'(palindrome("ab")), 0);
    expect_eq("a space in front", int'(palindrome(" aba")), 1);
    expect_eq("swap 11223344", int'(swap_bytes(32'h11223344) == 32'h44332211), 1);
    expect_eq("swap 000000FF", int'(swap_bytes(32'h000000FF) == 32'hFF000000), 1);
    expect_eq("distance of equal values", distance(32'h55, 32'h55), 0);
    expect_eq("distance 0 and F0F0", distance(0, 32'hF0F0), 8);
    expect_eq("distance of all", distance(32'hFFFFFFFF, 0), 32);`, true);

V(237, `// This block adds up the bytes of a packet. It has FOUR bugs. Find them from the messages,
// one after the other: first symptom, then cause, then one small correction.
//   - a byte counts only when valid = 1
//   - with last = 1 the packet ends: one clock later done = 1 for one clock,
//     and sum is the sum of ALL bytes of the packet, 16 bits
//   - len is the number of bytes, together with done
//   - the next packet may begin directly in the clock after last
module packet_sum (
  input  logic        clk, rst_n, valid, last,
  input  logic [7:0]  data,
  output logic        done,
  output logic [15:0] sum,
  output logic [7:0]  len
);
  logic [7:0] acc;
  logic [7:0] cnt;

  always_ff @(posedge clk or negedge rst_n)
    if (!rst_n) begin
      acc <= 0; cnt <= 0; sum <= 0; len <= 0; done <= 0;
    end
    else begin
      done <= last;
      if (valid) begin
        acc <= acc + data;
        cnt <= cnt + 1;
        if (last) begin
          sum <= acc;
          len <= cnt + 1;
          cnt <= 0;
        end
      end
    end
endmodule`, `module tb;
  logic clk = 0, rst_n = 0, valid = 0, last = 0, done;
  logic [7:0] data = 0, len;
  logic [15:0] sum;
  int n, s, d, dones = 0, sent = 0;
  packet_sum dut (.*);
  always #5 clk = ~clk;
  always @(posedge clk) if (rst_n) dones += int'(done);
  task give(int d, logic l, logic v = 1);
    data = d[7:0]; last = l; valid = v;
    @(negedge clk);
    valid = 0; last = 0;
  endtask
  task look(string what, int s, int l);
    expect_eq({what, ": done"}, int'(done), 1);
    expect_eq({what, ": sum"}, int'(sum), s);
    expect_eq({what, ": len"}, int'(len), l);
  endtask`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1; @(negedge clk);
    give(10, 0); give(20, 0); give(5, 1);        look("10 20 5", 35, 3);
    give(1, 0); give(2, 1);                      look("directly afterwards 1 2", 3, 2);
    @(negedge clk);
    expect_eq("done is only one clock long", int'(done), 0);
    give(7, 1);                                  look("one byte alone", 7, 1);
    give(200, 0); give(100, 0); give(250, 1);    look("large sum", 550, 3);
    give(4, 0); give(99, 1, 0);
    expect_eq("last without valid means nothing", int'(done), 0);
    give(6, 1);                                  look("packet with a gap", 10, 2);
    @(negedge clk); @(negedge clk);
    expect_eq("one done for each packet", dones, 5);
    for (int p = 0; p < 40; p++) begin
      n = int'($urandom_range(1, 12)); s = 0;
      for (int i = 0; i < n; i++) begin
        d = int'($urandom_range(0, 255));
        while ($urandom_range(0, 3) == 0) give(d + 1, $urandom_range(0, 1) == 1, 0);
        s += d;
        give(d, i == n - 1);
      end
      look("random packet", s, n);
    end`);

V(240, `// Divide without the operators / and %. 45 minutes.
//   - start = 1 while busy = 0: take a and b
//   - one bit of the result in each clock: subtract and shift, like by hand
//   - done = 1 for one clock, q and r stay until the next done. At most 12 clocks after start.
//   - b = 0: q = FF, r = a, and err = 1 together with the result. Otherwise err = 0
module divider (
  input  logic       clk, rst_n, start,
  input  logic [7:0] a, b,
  output logic       busy, done, err,
  output logic [7:0] q, r
);
  // your code

endmodule`, `module tb;
  logic clk = 0, rst_n = 0, start = 0, busy, done, err;
  logic [7:0] a = 0, b = 0, q, r;
  int n, x, y;
  divider dut (.*);
  always #5 clk = ~clk;
  task run(int i, int j);
    a = i[7:0]; b = j[7:0]; start = 1;
    @(negedge clk);
    start = 0; a = 8'h33; b = 8'h11;             // the inputs change afterwards
    n = 1;
    while (done !== 1 && n < 14) begin @(negedge clk); n++; end
    expect_eq($sformatf("%0d / %0d: finished in time", i, j), int'(done === 1 && n <= 12), 1);
    expect_eq($sformatf("%0d / %0d: q", i, j), int'(q), j == 0 ? 255 : i / j);
    expect_eq($sformatf("%0d / %0d: r", i, j), int'(r), j == 0 ? i : i % j);
    expect_eq($sformatf("%0d / %0d: err", i, j), int'(err), int'(j == 0));
    @(negedge clk);
    expect_eq("done is one clock long", int'(done), 0);
    expect_eq("busy is 0 afterwards", int'(busy), 0);
  endtask`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1; @(negedge clk);
    expect_eq("not busy after reset", int'(busy), 0);
    run(100, 7); run(7, 100); run(255, 1); run(255, 255); run(0, 9); run(200, 128); run(255, 129);
    run(42, 0); run(42, 6);
    // start during busy has no effect
    a = 90; b = 4; start = 1; @(negedge clk);
    a = 1; b = 1; @(negedge clk); start = 0;
    n = 0; while (done !== 1 && n < 14) begin @(negedge clk); n++; end
    expect_eq("start during busy is ignored: q", int'(q), 22);
    expect_eq("start during busy is ignored: r", int'(r), 2);
    @(negedge clk);
    for (int k = 0; k < 200; k++) begin
      x = int'($urandom_range(0, 255)); y = int'($urandom_range(0, 255)) >> $urandom_range(0, 7);
      run(x, y);
    end`);

K(243, `#include <stddef.h>
#include <limits.h>

/* 1. Text to number: spaces in front, one sign, then digits until something else comes.
      Store it in *out and return 0. No digit or NULL: return -1.
      Too large or too small for an int: return -2. *out changes only with return 0. */
int parse_int(const char *s, int *out) {
  return -1;
}

/* 2. Ring buffer for bytes. It holds SIZE bytes, not SIZE - 1. */
#define SIZE 8
struct ring {
  unsigned char buf[SIZE];
  unsigned head, tail;      /* use them as you like, ring_init sets them */
};
void ring_init(struct ring *r) {
}
/* 0 = stored, -1 = full */
int ring_put(struct ring *r, unsigned char c) {
  return -1;
}
/* the oldest byte 0 to 255, or -1 = empty */
int ring_get(struct ring *r) {
  return -1;
}`, `  int v = 77, i, k;
  struct ring r;
  expect_eq("42", parse_int("42", &v), 0);        expect_eq("value", v, 42);
  expect_eq("spaces and minus", parse_int("   -17", &v), 0); expect_eq("value", v, -17);
  expect_eq("+5 volts", parse_int("+5 volts", &v), 0);  expect_eq("value", v, 5);
  expect_eq("0", parse_int("000", &v), 0);        expect_eq("value", v, 0);
  v = 77;
  expect_eq("no digit", parse_int("abc", &v), -1);
  expect_eq("only a sign", parse_int("-", &v), -1);
  expect_eq("two signs", parse_int("--3", &v), -1);
  expect_eq("empty", parse_int("", &v), -1);
  expect_eq("NULL", parse_int(NULL, &v), -1);
  expect_eq("too large", parse_int("2147483648", &v), -2);
  expect_eq("too small", parse_int("-2147483649", &v), -2);
  expect_eq("much too large", parse_int("99999999999999999999", &v), -2);
  expect_eq("v has not changed", v, 77);
  expect_eq("largest int", parse_int("2147483647", &v), 0); expect_eq("value", v == INT_MAX, 1);
  expect_eq("smallest int", parse_int("-2147483648", &v), 0); expect_eq("value", v == INT_MIN, 1);

  memset(&r, 0xA5, sizeof r);
  r.head = 7; r.tail = 2;
  ring_init(&r);
  expect_eq("empty at first", ring_get(&r), -1);
  for (i = 0; i < SIZE; i++) expect_eq("put", ring_put(&r, (unsigned char)(250 + i)), 0);
  expect_eq("full after SIZE bytes", ring_put(&r, 1), -1);
  for (i = 0; i < SIZE; i++) expect_eq("get in order", ring_get(&r), (250 + i) & 255);
  expect_eq("empty again", ring_get(&r), -1);
  for (k = 0; k < 100; k++) {
    expect_eq("around the edge: put", ring_put(&r, (unsigned char)k), 0);
    if (k >= 3) expect_eq("around the edge: get", ring_get(&r), k - 3);
  }`);

V(245, `package mem_pkg;
  // A memory model as every testbench needs one. 32 bit address space, only what was written costs memory.
  //   - write: strb[i] = 1 writes byte i. The two lowest address bits are ignored.
  //   - read:  bytes that were never written read as FILL
  //   - known: 1 if all four bytes of the word have been written
  //   - diff:  number of bytes that were written in at least one of the two and read differently
  class memory;
    localparam bit [7:0] FILL = 8'hDE;

    function void write(bit [31:0] addr, bit [31:0] data, bit [3:0] strb = 4'hF);
    endfunction
    function bit [31:0] read(bit [31:0] addr);
      return 0;
    endfunction
    function bit known(bit [31:0] addr);
      return 0;
    endfunction
    function int diff(memory other);
      return 0;
    endfunction
  endclass
endpackage`, `module tb;
  import mem_pkg::*;
  memory a, b;
  bit [31:0] ref_m [bit [31:0]];
  bit [31:0] ad, d;`, `  initial begin
    a = new; b = new;
    expect_eq("never written", int'(a.read(32'h100) == 32'hDEDEDEDE), 1);
    expect_eq("reading does not make it known", int'(a.known(32'h100)), 0);
    a.write(32'h100, 32'h11223344);
    expect_eq("read back", int'(a.read(32'h100) == 32'h11223344), 1);
    expect_eq("known", int'(a.known(32'h100)), 1);
    a.write(32'h100, 32'hAABBCCDD, 4'b0101);
    expect_eq("strobes", int'(a.read(32'h100) == 32'h11BB33DD), 1);
    expect_eq("lowest address bits", int'(a.read(32'h103) == 32'h11BB33DD), 1);
    a.write(32'hFFFFFFFE, 32'h01020304, 4'b1000);
    expect_eq("part of a word at the top", int'(a.read(32'hFFFFFFFC) == 32'h01DEDEDE), 1);
    expect_eq("partly written is not known", int'(a.known(32'hFFFFFFFC)), 0);
    a.write(32'h200, 32'h5, 4'b0000);
    expect_eq("strb 0 writes nothing", int'(a.known(32'h200)), 0);
    expect_eq("b is empty", b.diff(b), 0);
    expect_eq("five bytes differ", a.diff(b), 5);
    expect_eq("the same from the other side", b.diff(a), 5);
    b.write(32'h100, 32'h11BB33DD);
    b.write(32'hFFFFFFFC, 32'h01000000, 4'b1000);
    expect_eq("equal now", a.diff(b), 0);
    b.write(32'h100, 32'h11BB33DC);
    expect_eq("one byte", a.diff(b), 1);
    for (int i = 0; i < 300; i++) begin
      ad = {24'h123, $urandom_range(0, 15), 2'b00} & 32'hFFFFFFFC; d = $urandom;
      a.write(ad, d); ref_m[ad] = d;
      ad = {24'h123, $urandom_range(0, 15), 2'b00} & 32'hFFFFFFFC;
      expect_eq("random", int'(a.read(ad) == (ref_m.exists(ad) ? ref_m[ad] : 32'hDEDEDEDE)), 1);
    end`, true);

K(248, `#include <stddef.h>
#include <stdint.h>

/* 1. Copy n bytes. The areas may overlap. Return dst. No memcpy, no memmove. */
void *my_memmove(void *dst, const void *src, size_t n) {
  return dst;
}

/* 2. Bit 0 becomes bit 31, bit 1 becomes bit 30 and so on. */
uint32_t reverse_bits(uint32_t x) {
  return x;
}

/* 3. 1 if the list runs in a circle, otherwise 0. No extra memory, do not change the list. */
struct node { int value; struct node *next; };
int has_cycle(const struct node *head) {
  return 0;
}

/* 4. Round addr up to the next multiple of align. align is a power of two. */
uint32_t align_up(uint32_t addr, uint32_t align) {
  return addr;
}`, `  char t[] = "0123456789";
  struct node n[5];
  int i;
  expect_eq("return value", my_memmove(t, t, 0) == t, 1);
  my_memmove(t + 2, t, 6);
  expect_eq("overlap to the right", strcmp(t, "0101234589"), 0);
  strcpy(t, "0123456789");
  my_memmove(t, t + 3, 6);
  expect_eq("overlap to the left", strcmp(t, "3456786789"), 0);
  strcpy(t, "0123456789");
  my_memmove(t + 5, t, 5);
  expect_eq("side by side", strcmp(t, "0123401234"), 0);
  expect_eq("reverse 1", reverse_bits(1u) == 0x80000000u, 1);
  expect_eq("reverse F0", reverse_bits(0xF0u) == 0x0F000000u, 1);
  expect_eq("reverse 12345678", reverse_bits(0x12345678u) == 0x1E6A2C48u, 1);
  expect_eq("reverse 0", (long)reverse_bits(0u), 0);
  for (i = 0; i < 5; i++) { n[i].value = i; n[i].next = i < 4 ? &n[i + 1] : NULL; }
  expect_eq("empty list", has_cycle(NULL), 0);
  expect_eq("straight list", has_cycle(n), 0);
  expect_eq("one node", has_cycle(&n[4]), 0);
  n[4].next = &n[2];
  expect_eq("end goes back to the middle", has_cycle(n), 1);
  n[4].next = &n[0];
  expect_eq("a full circle", has_cycle(n), 1);
  n[4].next = &n[4];
  expect_eq("a node points to itself", has_cycle(&n[4]), 1);
  expect_eq("align 0", (long)align_up(0, 4096), 0);
  expect_eq("align 1", (long)align_up(1, 4096), 4096);
  expect_eq("align 4096", (long)align_up(4096, 4096), 4096);
  expect_eq("align 13 to 8", (long)align_up(13, 8), 16);
  expect_eq("align to 1", (long)align_up(13, 1), 13);`);

PY(251, `# rows is the record of a valid/ready channel, one entry for each rising clock edge:
#   (valid, ready, data)      valid and ready are 0 or 1

def transfers(rows):
    """List of the data that were really transferred."""
    return []

def violations(rows):
    """List of (clock, text), in order. clock = index of the row in which it shows.
    "valid dropped":  valid was 1 without ready, and now it is 0
    "data changed":   valid was 1 without ready, is still 1, but data is different"""
    return []

def longest_wait(rows):
    """The longest time that one word waited: rows with valid = 1 and ready = 0
    directly one after the other."""
    return 0

def hangs(rows, limit):
    """Index of the row at which a wait has lasted limit rows for the first time, or None."""
    return None`, String.raw`good = [(0, 1, 0), (1, 0, 5), (1, 0, 5), (1, 1, 5), (1, 1, 6), (0, 0, 0), (1, 1, 7)]
check("transfers", lambda: transfers(good), [5, 6, 7])
check("ready alone is no transfer", lambda: transfers([(0, 1, 9)]), [])
check("nothing recorded", lambda: transfers([]), [])
check("a good record", lambda: violations(good), [])
check("a new word directly after a transfer", lambda: violations([(1, 1, 1), (1, 1, 2), (0, 1, 0)]), [])
check("valid dropped", lambda: violations([(1, 0, 5), (0, 0, 5)]), [(1, "valid dropped")])
check("data changed", lambda: violations([(1, 0, 5), (1, 0, 6), (1, 1, 6)]), [(1, "data changed")])
check("changed in the clock of ready", lambda: violations([(1, 0, 5), (1, 1, 6)]), [(1, "data changed")])
check("both", lambda: violations([(1, 0, 1), (1, 0, 2), (0, 0, 0), (1, 1, 3)]), [(1, "data changed"), (2, "valid dropped")])
check("wait", lambda: longest_wait(good), 2)
check("no wait", lambda: longest_wait([(1, 1, 1), (0, 0, 0)]), 0)
check("wait until the end", lambda: longest_wait([(1, 1, 1), (1, 0, 2), (1, 0, 2), (1, 0, 2)]), 3)
check("two waits are not added", lambda: longest_wait([(1, 0, 1), (1, 1, 1), (1, 0, 2), (1, 0, 2), (1, 1, 2)]), 2)
check("hangs", lambda: hangs([(0, 0, 0), (1, 0, 2), (1, 0, 2), (1, 0, 2), (1, 0, 2)], 3), 3)
check("does not hang", lambda: hangs(good, 3), None)
check("limit 1", lambda: hangs(good, 1), 1)`);
}
