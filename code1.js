// Verilog for Day 1. The page and the simulation tests both read this file.
const CODE_OK = `module seq1011 (
  input  wire clk, rst_n, din,
  output wire found
);
  localparam S0 = 3'd0, S1 = 3'd1, S2 = 3'd2,
             S3 = 3'd3, S4 = 3'd4;
  reg [2:0] state, nxt;

  // 1. State register
  always @(posedge clk or negedge rst_n)
    if (!rst_n) state <= S0;
    else        state <= nxt;

  // 2. Next-state logic
  always @(*) begin
    nxt = S0;
    case (state)
      S0: nxt = din ? S1 : S0;
      S1: nxt = din ? S1 : S2;
      S2: nxt = din ? S3 : S0;
      S3: nxt = din ? S4 : S2;
      S4: nxt = din ? S1 : S2;
      default: nxt = S0;
    endcase
  end

  // 3. Output logic (Moore)
  assign found = (state == S4);
endmodule`;

const CODE_LATCH = CODE_OK
  .replace("    nxt = S0;\n    case", "    case")
  .replace("S3: nxt = din ? S4 : S2;", "S3: if (!din) nxt = S2;");
const CODE_BLOCK = CODE_OK
  .replace("state <= S0;", "state = S0;")
  .replace("state <= nxt;", "state = nxt;");
const CODE_RESET = CODE_OK
  .replace("always @(posedge clk or negedge rst_n)\n    if (!rst_n) state <= S0;\n    else        state <= nxt;",
           "always @(posedge clk)\n    state <= nxt;");

const CODE_TB = `\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0, din = 0;
  wire found;
  reg [3:0] hist;
  integer i, checks = 0, errors = 0, hits = 0;

  seq1101 dut (.clk(clk), .rst_n(rst_n), .din(din), .found(found));

  always #5 clk = ~clk;

  // Golden model: remember the last 4 bits
  always @(posedge clk or negedge rst_n)
    if (!rst_n) hist <= 4'b0000;
    else        hist <= {hist[2:0], din};

  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 500; i = i + 1) begin
      din = $random;
      @(negedge clk);
      checks = checks + 1;
      if (hist == 4'b1101) hits = hits + 1;
      if (found !== (hist == 4'b1101)) begin
        errors = errors + 1;
        if (errors <= 5)
          $display("ERROR t=%0t hist=%b found=%b", $time, hist, found);
      end
    end
    $display("RESULT %s checks=%0d errors=%0d hits=%0d",
             (errors == 0) ? "PASS" : "FAIL", checks, errors, hits);
    $finish;
  end
endmodule`;
const CODE_PORTS = `module seq1101 (
  input  wire clk, rst_n, din,
  output wire found
);
  // your Moore FSM here
endmodule`;
