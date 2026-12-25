// English text for chapters-02.js (Days 7 to 26). See chapters-01.en.js for the rules.
{
const pre = s => `<pre>${esc(s)}</pre>`;
const GIT = '<a href="https://git-scm.com/book">Pro Git</a>, a free online book.', MAKE = '<a href="https://www.gnu.org/software/make/manual/">GNU Make manual</a>.';
const CUM = '<a href="https://rfsoc.mit.edu/6S965/_static/F24/lectures/CummingsSNUG2000SJ_NBA.pdf">Clifford Cummings: SNUG 2000 paper on nonblocking assignments</a>.';
// Typed-command practice: English question and reason, found by the first accepted answer
const CMD = (d, m) => () => { const x = CH[d].lab.gen(), [q, why] = m[x.s[0]]; return {...x, q, why}; };

/* ===== Week 2: timing ===== */
CH_EN[7] = {title: 'Calculating setup slack', goal: 'Every line of an STA report is the formula you saw on Day 3. Today you read it as a report.',
steps: [
 {name: 'The report', h: 'Read a timing report from top to bottom', html: pre(`clock edge (launch)          0.00
clk-to-Q  U1                 0.25    0.25
NAND2     U2                 0.40    0.65
adder     U3                 1.90    2.55
data arrival time                    2.55
----------------------------------------
clock edge (capture)         3.00    3.00
clock uncertainty           -0.10    2.90
setup time                  -0.15    2.75
data required time                   2.75
----------------------------------------
slack (MET)                          0.20`) + '<p><b>Slack = required − arrival.</b> The first column is the delay of each cell and the second is the running total. Look for the largest delay first: here it is the adder. That is where an improvement helps most.</p>'},
 {name: 'Try it', h: 'Bring the slack to zero', html: '<p>Keep the clock period at 5 ns, raise the combinational delay and find the exact value where setup slack becomes 0. That is the limit of this path.</p>'},
 {name: 'The words', h: 'WNS and TNS', html: '<ul><li><b>WNS</b> (worst negative slack): the slack of the worst path. It tells you how deep the problem is.</li><li><b>TNS</b> (total negative slack): the sum of negative slack over all failing endpoints. It tells you how wide the problem is.</li></ul><p>WNS −0.3 with TNS −0.3 means a single bad path. WNS −0.3 with TNS −400 means you should think again about the architecture or the constraints.</p>'}],
lab: {h: 'Practice: slack from a report', text: 'Subtract arrival from required. Use a minus sign if it is negative.', gen: EN(7, [])},
quiz: [
 ['Arrival 3.2 ns, required 3.0 ns. Slack?', ['+0.2', '−0.2', '6.2', '0'], 'Required − arrival = −0.2, a violation.'],
 ['WNS is small but TNS is a very large negative number. What does it mean?', ['One path is bad', 'Many endpoints fail by a little', 'A hold problem', 'There is no clock'], 'TNS is the sum over all failing endpoints.'],
 ['What does clock uncertainty do to setup slack?', ['Increases it', 'Reduces it', 'Leaves it unchanged', 'Sets it to zero'], 'The edge may come early, so we assume less time is available.'],
 ['Which cell would you improve first?', ['The very first one', 'The one with the smallest delay', 'The one with the largest delay on the critical path', 'Any of them'], 'Speeding up a cell that is not on the critical path does not change WNS.']],
why: 'Why do you look at both WNS and TNS in a report?', refs: [WE + 'the chapter on sequencing.', HE + 'sequential timing.']};

CH_EN[8] = {title: 'Hold violations and how to fix them', goal: 'Once the chip is made, a hold failure cannot be fixed by changing the clock. So it must be caught before that.',
steps: [
 {name: 'Where', h: 'The biggest risk is flops wired straight to each other', html: '<p>In a shift register or scan chain there is almost no logic between flops. Data reaches the next flop after little more than clk-to-Q. If the capture flop also gets its clock late, new data wipes out the old.</p><p>Below, set combinational delay to 0 and skew to 0.5, then raise the delay until the slack is met.</p>'},
 {name: 'The cure', h: 'Add delay, but in the right place', html: '<p>The usual hold fix is a <b>buffer or delay cell</b> in the fast path. The trouble is that the same wire may also be part of a slow path. Then fixing hold breaks setup.</p><p>So place the buffer where only the fast path goes, often next to the D pin of the capture flop.</p>'},
 {name: 'Corners', h: 'Setup and hold fail in different weather', html: '<p>Setup is hardest in the <b>slow corner</b>, where cells are slow. Hold is hardest in the <b>fast corner</b>, where data races ahead. So both are checked at every corner that matters. Hold fixing is usually done after the clock tree is built, because the real skew is only known then.</p>'}],
lab: {h: 'Practice: how many buffers', text: 'Find the hold slack first, then how many whole buffers are needed. A slack of exactly 0 is fine.', gen: EN(8, [[/हर buffer ([\d.]+) ns का है। कितने buffers\?/g, 'Each buffer adds $1 ns. How many buffers?'], ['पहले से ठीक है।', 'It is already met.'], ['ऊपर पूरा करके', 'rounded up to']])},
quiz: [
 ['Why are hold violations common in scan chains?', ['The clock is fast', 'There is almost no logic between the flops', 'There is no reset', 'The flops are large'], 'The data path is very short.'],
 ['What can go wrong if a hold buffer is put in the wrong place?', ['It can cause a setup violation', 'A latch is created', 'The clock stops', 'Nothing'], 'The same wire may also be in a slow path.'],
 ['Which corner is hardest for hold?', ['Slow', 'Fast', 'Both the same', 'Typical'], 'That is where data arrives earliest.'],
 ['Why is hold fixed after the clock tree?', ['A tool limitation', 'The real skew is known then', 'To save area', 'Setup no longer matters'], 'Skew appears directly in the hold formula.']],
why: 'How can adding a hold buffer break setup? Give an example.', refs: [WE + 'the chapter on sequencing.', HE + 'the section on hold time.']};

CH_EN[9] = {title: 'Clock skew and jitter', goal: 'The clock does not reach every flop at the same moment, and it is not exactly on time every cycle either.',
steps: [
 {name: 'The difference', h: 'Skew is a difference in place, jitter in time', html: '<div class="two"><div><h4>Skew</h4><p>The same edge reaches two flops at different times. It stays about the same every cycle. It affects both setup and hold.</p></div><div><h4>Jitter</h4><p>At one place, the edge moves a little earlier or later each cycle. Setup is measured between two different edges, so jitter hits it directly. Hold is about a single edge, so the effect is very small.</p></div></div>'},
 {name: 'Move the skew', h: 'Skew gives to one and takes from the other', html: '<p>Set skew to +0.5 and then −0.5 and watch both slacks. Whatever one gains, the other loses.</p>', after: '<p><b>Useful skew:</b> if one stage is short on setup and the next has time to spare, the clock of the flop between them is delayed on purpose. This is a loan, not free time: the next stage loses the same amount, and hold must be checked again.</p>'},
 {name: 'Uncertainty', h: 'Before and after the clock tree', html: '<p>Before the clock tree exists, the tool does not know the real skew. So <b>uncertainty</b> covers an estimate of skew, the jitter and some margin. Once the tree is built, skew comes from real values and uncertainty is reduced. If you do not reduce it, skew is counted twice.</p>'}],
lab: {h: 'Practice: slack with skew and jitter', text: 'For setup, subtract jitter and add positive skew.', gen: EN(9, [['कुल data delay', 'total data delay']])},
quiz: [
 ['Why does jitter have little effect on hold?', ['Hold looks at a single edge', 'Jitter is small', 'Hold time is zero', 'The effect is not small'], 'Launch and capture come from the same edge, so its movement almost cancels.'],
 ['Useful skew gives stage 1 an extra 0.2 ns. What happens to the setup slack of stage 2?', ['Up by 0.2', 'Down by 0.2', 'No change', 'Doubles'], 'Stage 2 now starts 0.2 ns later.'],
 ['Why is uncertainty reduced after the clock tree is built?', ['Skew is now calculated directly', 'Jitter is gone', 'To save area', 'It is not reduced'], 'Otherwise skew is subtracted twice.'],
 ['What does negative skew (early capture) do?', ['Improves setup', 'Makes setup worse and hold better', 'Makes both worse', 'Improves both'], 'The data has less time.']],
why: 'Why is useful skew called a loan?', refs: [WE + 'the sections on clocking.', HE + 'clock skew.']};

CH_EN[10] = {title: 'Finding the maximum frequency', goal: 'A design is only as fast as its slowest path.',
steps: [
 {name: 'The slowest', h: 'Three paths, one verdict', html: '<p>Clk-to-Q plus setup is taken as 0.5 ns on every path. Move the sliders and see that frequency improves only when you improve the red path.</p>'},
 {name: 'Pipeline', h: 'Cutting the path', html: '<p>Put a register in the middle of 8 ns of logic to split it into 4 + 4. The period drops from 8.5 to 4.5 ns, or from 118 to 222 MHz. That is not double, because the register costs 0.5 ns in every stage.</p><p><b>The price:</b> one more cycle of latency, more flops and more power. If the split is uneven, such as 6 + 2, the larger part still sets the limit.</p><p>Control signals that travel with the pipeline, such as valid, must be delayed by the same number of cycles. Many bugs are found here.</p>'},
 {name: 'Exceptions', h: 'Not every path has one cycle', html: '<ul><li><b>False path:</b> never used in real operation. One example is a path between two async clocks that a synchronizer takes care of.</li><li><b>Multicycle path:</b> the design itself guarantees that the result is read only after several cycles.</li></ul><p>The tool does not verify these declarations, it believes them. If one is wrong, the timing report looks clean and the chip fails.</p>'}],
lab: {h: 'Practice: find the MHz', text: 'Get the period from the longest path, then the frequency. Answer with a whole number.', gen: EN(10, [['clk-to-Q और setup मिलाकर', 'clk-to-Q plus setup is'], ['Max frequency कितने MHz?', 'Maximum frequency in MHz?'], ['सबसे लंबा', 'Longest:'], ['= करीब', '= about']])},
quiz: [
 ['10 ns of logic is split into 5 equal stages, and a register costs 0.5 ns. Period?', ['2.0', '2.5', '10.5', '0.5'], '10/5 + 0.5 = 2.5 ns.'],
 ['What does adding a pipeline stage not improve?', ['Frequency', 'Throughput', 'Latency of one operation', 'Setup slack'], 'One operation now takes more cycles and also pays for the extra register.'],
 ['A multicycle path is declared by mistake. The result?', ['The tool gives an error', 'A clean report, but the chip may fail', 'Area grows', 'Nothing'], 'The tool trusts the declaration.'],
 ['A stage was added to the datapath but not to valid. The symptom?', ['Valid appears with the wrong data', 'Hold violation', 'Latch', 'Reset fails'], 'Valid arrives one cycle early.']],
why: 'Why does doubling the pipeline stages not double the frequency?', refs: [HE + 'parallelism and pipelining.', WE + 'sequencing.']};

CH_EN[11] = {title: 'Clock dividers and glitches', goal: 'One tiny unwanted pulse on a clock can act as a real edge.',
steps: [
 {name: 'Divider', h: 'Dividing by two is easy', html: pre(`always @(posedge clk or negedge rst_n)
  if (!rst_n) clk2 <= 1'b0;
  else        clk2 <= ~clk2;`) + '<p>For even N, use a counter and stay high for N/2 cycles and low for N/2. For <b>odd N</b>, a 50% duty cycle needs half a cycle, which posedge alone cannot give. So the posedge signal is ORed with a copy of it taken on negedge.</p>'},
 {name: 'Gating', h: 'Why ANDing a clock is dangerous', html: '<p>If enable changes while the clock is high, the pulse is cut. A gate with a latch lets enable through only while the clock is low. Use the sliders to create a cut pulse.</p>'},
 {name: 'Good habit', h: 'Ask before you create a new clock', html: '<p>On both FPGA and ASIC, a <b>clock enable</b> is often better: keep one clock and let the flop work once every N cycles.</p>' + pre(`always @(posedge clk)
  if (tick) q <= d;   // tick is high once every N cycles`) + '<p>This creates no new clock domain. If you need to save power, the synthesis tool inserts an integrated clock gating cell from the library, which already contains the latch.</p>'}],
lab: {h: 'Practice: divider frequency', text: 'Give the output frequency in MHz.', gen: EN(11, [[/(\d+) MHz clock पर एक free-running binary counter है। उसके bit (\d) \(LSB = bit 0\) की frequency\?/g, 'A free-running binary counter uses a $1 MHz clock. What is the frequency of its bit $2 (LSB = bit 0)?'], [/Bit (\d), 2 की घात (\d) = (\d+) से भाग देता है।/g, 'Bit $1 divides by 2 to the power $2 = $3.'], [/Counter 0 से (\d+) तक गिनकर लौटता है, output हर चक्कर में एक pulse देता है। Input (\d+) MHz. Output pulses की दर\?/g, 'A counter runs from 0 to $1 and starts again, and the output gives one pulse per lap. Input $2 MHz. Rate of output pulses?'], [/हर (\d+) cycles में एक pulse/g, 'One pulse every $1 cycles']])},
quiz: [
 ['With AND-only clock gating, when is it safe to change enable?', ['While the clock is high', 'While the clock is low', 'Any time', 'Only in reset'], 'While the clock is low, the AND output is 0 anyway.'],
 ['Divide by 3 with 50% duty. What do you need?', ['Posedge only', 'Both edges', 'Only a PLL will do', 'It is impossible'], 'It must stay high for 1.5 cycles.'],
 ['What is the main advantage of a clock enable over a divider?', ['Fewer bits', 'No new clock domain is created', 'A faster clock', 'No reset needed'], 'Timing and CDC stay simple.'],
 ['Selecting between two clocks with a plain mux?', ['Is fine', 'Can glitch', 'Improves setup', 'Will not synthesize'], 'Select can change while either clock is high. You need a glitch-free mux.']],
task: 'Write a divide-by-3 whose output has a 50% duty cycle: 1.5 clocks high, 1.5 clocks low.',
why: 'In clock gating, why is there a latch before the AND?', refs: [WE + 'the section on clock gating.', NPTEL + '.']};

/* ===== Week 3: CDC ===== */
CH_EN[12] = {title: 'Understanding MTBF', goal: 'How reliable a synchronizer is should be stated as a number, not a guess.',
steps: [
 {name: 'The formula', h: 'Time sits in the exponent', html: '<p>MTBF = e<sup>(t<sub>r</sub>/τ)</sup> / (T<sub>0</sub> f<sub>clk</sub> f<sub>data</sub>)</p><p>Double f and the bottom doubles. But the period halves, so t<sub>r</sub> is roughly halved too, and that is where it really hurts. Move the clock from 400 to 1000 MHz and see.</p>'},
 {name: 'How much is enough', h: 'Think of the whole fleet, not one chip', html: '<p>An MTBF of 100 years for one synchronizer sounds good. But with 1000 synchronizers on a chip, the chip has an MTBF of 0.1 years. Sell 10,000 chips and somewhere one goes wrong about every five minutes.</p><p>Divide MTBF by the number of synchronizers and by the number of chips. That is why the target is set very high.</p>'},
 {name: 'When 3 flops', h: 'When to add a third flop', html: '<ul><li>The clock is very fast</li><li>τ grows at low voltage or a cold corner</li><li>Safety applications such as automotive</li></ul><p>The price is only one cycle of latency and one flop. Libraries often have special synchronizer cells with a smaller τ.</p>'}],
lab: {h: 'Practice: MTBF arithmetic', text: 'Answer in years.', gen: EN(12, [[/एक synchronizer का MTBF (\d+) साल है। हर chip में (\d+) synchronizers और कुल (\d+) chips हैं। पूरे समूह का MTBF कितने साल\?/g, 'One synchronizer has an MTBF of $1 years. Each chip has $2 synchronizers. Number of chips: $3. What is the MTBF of the whole group in years?'], [' साल.', ' years.']])},
quiz: [
 ['What affects MTBF most strongly?', ['f_data', 'T0', 'The settling time t_r', 'Reset'], 'It is in the exponent.'],
 ['Data rate doubles and nothing else changes. MTBF?', ['Halves', 'Doubles', 'Grows e times', 'Stays the same'], 'f_data is a plain factor in the denominator.'],
 ['Adding one more τ to t_r multiplies MTBF by about?', ['2', '2.7', '10', '1.1'], 'e to the power 1.'],
 ['MTBF of a chip with 1000 synchronizers compared with one synchronizer?', ['The same', '1000 times lower', '1000 times higher', 'Half'], 'A failure in any one of them is a failure of the chip.']],
why: 'Why might an MTBF of 100 years for one synchronizer not be enough?', refs: [WE + 'the section on synchronizers.', HE + 'metastability and synchronizers.']};

CH_EN[13] = {title: 'Pulse synchronizer', goal: 'How to carry a one-cycle pulse from a fast clock to a slow one without losing or repeating it.',
steps: [
 {name: 'The problem', h: 'The pulse was lost between two edges', html: '<p>One pulse at 400 MHz lasts 2.5 ns. A 50 MHz clock looks every 20 ns. With a plain 2-FF synchronizer most pulses are never seen. In the other direction, slow to fast, the same pulse stays 1 for many cycles and is counted many times.</p>'},
 {name: 'Toggle', h: 'Turn the pulse into a change', html: '<p>A pulse does not last, but a <b>change of level</b> does. Go through each step.</p>', frames: [
   [pre('clk_a:   pulse_a = 1\ntoggle:  0 -> 1'), 'On every pulse, the toggle flop in the source flips.'],
   [pre('toggle = 1 (held)\nclk_b flop 1 = 1'), 'The level stays, so clk_b is sure to catch it.'],
   [pre('flop 1 = 1, flop 2 = 1, flop 3 = 0'), 'The second flop gives a stable value and the third remembers the previous one.'],
   [pre('pulse_b = flop 2 ^ flop 3 = 1'), 'The two differ, so a change has just happened. A one-cycle pulse.'],
   [pre('flop 3 = 1, pulse_b = 0'), 'In the next cycle both are equal and the pulse ends.']]},
 {name: 'The limit', h: 'When pulses come too close together', html: '<p>If the toggle flips twice and returns to where it was before clk_b looked, <b>both</b> pulses are lost. So two pulses need a gap of at least about 1.5 receiving periods. If they can come closer, use a handshake or an async FIFO.</p><p><b>For DV:</b> write an assertion that the source keeps this gap. The synchronizer itself will not complain.</p>'}],
lab: {h: 'Practice: the gap between pulses', text: 'Use the 1.5 receiving period rule and round up to whole source cycles.', gen: EN(13, [['दो pulses के बीच कम से कम कितने source cycles?', 'What is the minimum gap between two pulses, in source cycles?'], [/एक source cycle ([\d.]+) ns का है, इसलिए /g, 'One source cycle is $1 ns, so ']])},
quiz: [
 ['In a toggle synchronizer, how does the receiver make the pulse?', ['With an AND', 'With the XOR of two successive values', 'With a counter', 'With a latch'], 'A change from 0 to 1 and a change from 1 to 0 are both pulses.'],
 ['A pulse goes from a slow to a fast clock through a plain 2-FF. The problem?', ['It is lost', 'It stays 1 for many cycles', 'Metastability', 'None'], 'You need edge detection.'],
 ['Two pulses arrive very close together. The toggle synchronizer?', ['Catches both', 'May lose both', 'Reports an error', 'Stops'], 'The toggle came back to its old value.'],
 ['What should drive a signal that goes straight into a synchronizer?', ['The output of a flop', 'The output of a gate', 'An input pin', 'A clock'], 'This avoids glitches.']],
task: 'Write a toggle-based pulse synchronizer. For every <code>pulse_a</code>, <code>pulse_b</code> must be high for exactly one clk_b cycle.',
why: 'What do you gain by sending a toggle instead of a pulse?', refs: [WE + 'synchronizers.', HE + 'synchronizers.']};

CH_EN[14] = {title: 'Handshake crossing', goal: 'You need to send a whole word to another clock. The trick: hold the word still and carry only a one-bit signal across.',
steps: [
 {name: 'The idea', h: 'Do not synchronize the data, hold it', html: '<p>The source first puts data in a register, then raises <code>req</code>. The req reaches the receiver through two flops. By then the data has been steady for a long time, so it can be read directly without a synchronizer. The receiver returns <code>ack</code>, and until then the source does not touch the data.</p>'},
 {name: '4 steps', h: 'Four-phase handshake', html: '<p>At each step, see who is waiting for whom.</p>', frames: [
   [pre('data = A5   req = 0   ack = 0'), 'The source has placed the data. It has not raised req yet.'],
   [pre('data = A5   req = 1   ack = 0'), 'req goes up. The receiver sees it after 2 cycles of clk_b.'],
   [pre('data = A5   req = 1   ack = 1   valid_b'), 'The receiver took the data and raised ack.'],
   [pre('data = A5   req = 0   ack = 1'), 'The source saw ack and lowered req.'],
   [pre('data = ??   req = 0   ack = 0'), 'The receiver lowered ack. New data can be placed now.']]},
 {name: 'The price', h: 'Safe, but slow', html: '<p>A four-phase handshake crosses clocks four times. In <b>two-phase</b>, the changes of req and ack are the signals, so there are only two crossings. The logic is a little harder and the speed roughly doubles.</p><p>For continuous data use an async FIFO. For an occasional config word, a handshake is small and clean.</p>'}],
lab: {h: 'Practice: time for one transfer', text: 'Assume each crossing takes exactly 2 cycles of the receiving clock and other logic takes no time.', gen: EN(14, [[/एक (four|two)-phase handshake में कुल कितने ns\?/g, 'How many ns does one $1-phase handshake take in total?'], ['req और ack, दोनों उठते और गिरते हैं:', 'req and ack each go up and down:'], ['req एक बार और ack एक बार:', 'req once and ack once:']])},
quiz: [
 ['Why is there no synchronizer on the data bus?', ['It is expensive', 'Data is steady by the time req is seen', 'The bus is small', 'It is a mistake'], 'Only one bit crosses.'],
 ['The source changed the data before ack. The danger?', ['The receiver may capture a wrong word', 'None', 'Deadlock', 'Latch'], 'Keeping the data steady is a condition of the protocol.'],
 ['req comes straight out of combinational logic. The problem?', ['It is slow', 'A glitch can be taken for req', 'ack never comes', 'None'], 'The receiver would treat the glitch as a real request.'],
 ['When would you use an async FIFO instead of a handshake?', ['Never', 'When a lot of data flows continuously', 'When sending one bit', 'When the clocks are the same'], 'A FIFO can take a word every cycle.']],
task: 'Write a handshake for an 8-bit word. <code>send</code> is accepted while <code>busy</code> is 0, and busy is 1 from the next cycle. For each word, <code>valid_b</code> is high for exactly one clk_b cycle. <code>data_a</code> may change after <code>send</code>.',
why: 'Why is the data bus safe without a synchronizer?', refs: [WE + 'synchronizers and arbiters.', HE + 'synchronizers.']};

CH_EN[15] = {title: 'The multi-bit CDC mistake', goal: 'Why a synchronizer on every bit is not enough, and what Gray code changes.',
steps: [
 {name: 'The mistake', h: 'Bits do not arrive together', html: '<p>Each wire has a different length and each synchronizer decides on its own. If the sampling edge falls in the middle of a change, some bits are old and some are new. Look at the step from 7 to 8.</p>'},
 {name: 'Gray', h: 'Change only one bit at a time', html: pre('assign gray = bin ^ (bin >> 1);') + '<p>Now a read in mid-change gives either the old or the new value, and both are <b>valid</b>. A slightly old pointer does not make the FIFO wrong, only cautious.</p><p><b>Two conditions:</b> the value moves one step at a time, and the count wraps at a power of 2. The Gray value must come straight from a flop, so register it after the XOR.</p>'},
 {name: 'Choosing', h: 'Which method when', html: '<ul><li><b>One control bit:</b> 2-FF</li><li><b>A one-cycle pulse:</b> toggle synchronizer</li><li><b>A counter or pointer:</b> Gray code and 2-FF</li><li><b>An occasional word:</b> handshake</li><li><b>Continuous data:</b> async FIFO</li><li><b>Config that does not change during operation:</b> read it only once it is stable, and write that rule down</li></ul><p>Another hidden mistake is <b>reconvergence</b>: two related bits are synchronized separately and meet again in one gate. They may arrive in different cycles.</p>'}],
lab: {h: 'Practice: binary to Gray', text: 'Answer in 4 bits, such as 0110.', gen: EN(15, [[/Gray code (\d+) का binary क्या है\?/g, 'What is the binary value of Gray code $1?'], ['सबसे बाईं bit वही रहती है, फिर हर bit = पिछली binary bit XOR Gray bit:', 'The leftmost bit stays the same, then each bit = previous binary bit XOR Gray bit:'], [/Binary (\d+) का Gray code\?/g, 'What is the Gray code of binary $1?']])},
quiz: [
 ['How many bits change in binary from 0111 to 1000?', ['1', '2', '3', '4'], 'So any of the 16 values may be seen in between.'],
 ['When is a Gray pointer not safe?', ['When the value jumps by more than one step', 'When the clock is slow', 'When the depth is 16', 'During reset'], 'Jumping several steps changes several bits.'],
 ['The receiver got a slightly old Gray pointer. The FIFO?', ['Loses data', 'Thinks for a while that it is fuller or emptier than it is', 'Stops', 'Resets'], 'This error is on the safe side.'],
 ['Two related bits went through separate synchronizers and met in one gate. What is this called?', ['Race', 'Reconvergence', 'Glitch', 'Fan-out'], 'CDC tools report it separately.']],
task: 'Write a 4-bit counter with a Gray output. <code>gray</code> must come straight from a register.',
why: 'Why does the FIFO stay correct even when the Gray pointer it sees is a little old?', refs: [WE + 'synchronizers.', HE + 'number systems and synchronizers.']};

CH_EN[16] = {title: 'Reset synchronizer', goal: 'Reset should apply at once, but release in step with the clock.',
steps: [
 {name: 'The problem', h: 'Releasing reset is also a crossing', html: '<p>If an async reset is released near a clock edge, some flops start on this edge and others on the next. If two bits of an FSM wake up in different cycles, the machine can land in a wrong state. The rules are called <b>recovery</b> (before the edge) and <b>removal</b> (after the edge).</p>'},
 {name: 'The solution', h: 'Two flops, the first one captures a 1', html: pre(`always @(posedge clk or negedge arst_n)
  if (!arst_n) {ff2, ff1} <= 2'b00;
  else         {ff2, ff1} <= {ff1, 1'b1};`), frames: [
   [pre('arst_n = 0   ff1 = 0   ff2 = 0'), 'Reset applied. Both go to 0 at once, even without a clock.'],
   [pre('arst_n = 1   ff1 = 0   ff2 = 0'), 'Reset is released outside, but the internal reset is still on.'],
   [pre('edge 1:      ff1 = 1   ff2 = 0'), 'ff1 may go metastable. D and Q of ff2 were both 0, so it is safe.'],
   [pre('edge 2:      ff1 = 1   ff2 = 1'), 'Now the internal reset is released with the clock. All flops start on the same edge.']]},
 {name: 'The rules', h: 'One for each clock domain', html: '<ul><li>A separate reset synchronizer for every clock domain</li><li>Decide on purpose in which order the domains wake up</li><li>Keep a way to control reset directly from a pin in test mode</li><li>No combinational logic on the reset line, or a glitch will reset the chip</li></ul>'}],
lab: {h: 'Practice: when is reset released', text: 'Rising edges are at 5, 15, 25, ... ns (period 10). Take clk-to-Q as zero.', gen: EN(16, [[/arst_n (\d+) ns पर हटा। Synchronizer का output किस समय \(ns\) 1 होगा\?/g, 'arst_n is released at $1 ns. At what time (ns) does the synchronizer output become 1?'], [/पहली edge (\d+) ns पर ff1 = 1, दूसरी (\d+) ns पर ff2 = 1/g, 'At the first edge, $1 ns, ff1 = 1. At the second, $2 ns, ff2 = 1']])},
quiz: [
 ['In a reset synchronizer, what is D of the first flop tied to?', ['arst_n', "1'b1", "1'b0", 'Clock'], 'As soon as reset is released, the 1 moves forward.'],
 ['When does a recovery violation happen?', ['When reset is applied', 'When reset is released too close to the next edge', 'When the clock stops', 'During setup'], 'It is a setup-like rule for reset.'],
 ['There are two clock domains. Reset synchronizers?', ['One is enough', 'One for each domain', 'None needed', 'Four'], 'The release must follow each clock.'],
 ['The clock is stopped and you apply reset. Will this circuit reset its outputs?', ['No', 'Yes, applying it is async', 'After two cycles', 'Only ff1'], 'The clock is needed only for the release.']],
task: 'Write a reset synchronizer.',
why: 'Why is the second flop not at risk of metastability?', refs: [WE + 'sequencing.', NPTEL + '.']};

/* ===== Week 4: Verilog ===== */
CH_EN[17] = {title: 'Blocking and nonblocking', goal: 'The most asked question in Verilog interviews. Learn the reason, not just the rule.',
steps: [
 {name: 'Swap', h: 'The same code, two results', html: '<p>We start with a = 1, b = 2. Go step by step through what happens within one clock edge.</p>', frames: [
   [pre('Blocking            Nonblocking\na = b;              a <= b;\nb = a;              b <= a;'), 'Before both: a = 1, b = 2.'],
   [pre('a = 2, b = 2        2 is waiting for a (a is still 1)'), 'Blocking changed a at once. Nonblocking only read the right side.'],
   [pre('b = a -> 2          1 is waiting for b'), 'Blocking read the new value of a, and the old 1 is lost.'],
   [pre('a = 2, b = 2        a = 2, b = 1'), 'Nonblocking applied all updates together at the end. This is what real flops do.']]},
 {name: 'Regions', h: 'The simulator splits one moment into parts', html: '<p>In each time step the <b>active</b> part runs first: blocking assignments and reading the right side of nonblocking ones. Then comes the <b>NBA</b> part: the nonblocking updates. The order in which two always blocks run is not defined. With nonblocking the order does not matter, because all the reading is already done.</p>'},
 {name: 'The rules', h: 'Four rules are enough', html: '<ol><li><code>&lt;=</code> in a clocked block</li><li><code>=</code> in a combinational block</li><li>Never both in one block</li><li>Drive a signal from only one always block</li></ol><p>With <code>&lt;=</code> in a combinational block, intermediate values are read before they update, and simulation can differ from hardware.</p>'}],
lab: {h: 'Practice: values after some clocks', text: 'Both lines are in the same always @(posedge clk) block.', gen: EN(17, [['शुरू में a', 'Start with a'], [/(\d) clocks के बाद b\?/g, 'What is b after $1 clocks?'], ['दोनों दाईं तरफ पुराने मानों से बनती हैं।', 'Both right sides use the old values.'], ['a पहले बदल गया, इसलिए b = नया a + b = 2b.', 'a changed first, so b = new a + b = 2b.']])},
quiz: [
 ['A shift register with blocking, in the order q1 = d; q2 = q1; q3 = q2; How many flops?', ['3', '2', '1', '0'], 'd reaches all three in one clock, so all three are the same.'],
 ['Two separate always @(posedge clk) blocks contain a = b; and b = a; The result?', ['A swap', 'Depends on the simulator’s order', 'Both 0', 'Compile error'], 'This is a race condition.'],
 ['With nonblocking, when is the right side read?', ['In the NBA part', 'In the active part, as soon as the line is reached', 'On the next clock', 'Never'], 'Only the writing is postponed.'],
 ['You print a signal with $display right after <=. What do you see?', ['The new value', 'The old value', 'x', 'z'], 'The update has not happened yet. $strobe shows the new value.']],
task: 'This 3-stage pipeline works wrongly. Fix it only by changing the kind of assignment. Do not change the order of the lines.',
why: 'Why does nonblocking not create a race condition?', refs: [CUM, NPTEL + '.']};

CH_EN[18] = {title: 'When a latch appears', goal: 'A latch appears by accident when combinational code stays silent on some path.',
steps: [
 {name: 'The cause', h: 'Silence means remember', html: '<div class="two"><div><h4>Makes a latch</h4>' + pre(`always @(*)
  if (en) y = d;`) + '<p>What is y when en = 0? Nothing is written, so the old value has to be kept.</p></div><div><h4>Does not</h4>' + pre(`always @(posedge clk)
  if (en) q <= d;`) + '<p>Here a flop already keeps the old value. This is a flop with an enable.</p></div></div>'},
 {name: 'Three forms', h: 'Where latches hide', html: '<ul><li>An <code>if</code> without an <code>else</code></li><li>A <code>case</code> with missing values and no <code>default</code></li><li>One of several outputs is forgotten in one branch. This is the hardest to see, because there is a default.</li></ul>' + pre(`case (op)
  2'd0: begin y = a; v = 1'b1; end
  2'd1: begin y = b;           end   // v is missing
  default: begin y = 0; v = 0; end
endcase`)},
 {name: 'Prevention', h: 'Put defaults on the first lines', html: pre(`always @(*) begin
  y = 4'd0;        // a default for every output, at the top
  v = 1'b0;
  case (op) ...`) + '<p>In SystemVerilog, write <code>always_comb</code>. The tool warns you if a latch appears. Make it a habit on every design to search the synthesis log for "latch inferred".</p><p>A latch is not always bad: clock gating uses one on purpose. The bad one is the one nobody intended.</p>'}],
lab: {h: 'Practice: how many latch bits', text: 'Look at the width of each output and the branches where it is written.', gen: EN(18, [['एक branch में छूटा', 'missing in one branch'], ['हर branch में लिखा', 'written in every branch'], ['कुल latch bits?', 'Total latch bits?'], ['जो output किसी एक भी रास्ते पर छूटता है, उसकी हर bit पर latch बनता है।', 'If an output is missing on even one path, every bit of it becomes a latch.']])},
quiz: [
 ['always @(posedge clk) if (en) q <= d; has no else. What does it make?', ['A latch', 'A flop with an enable', 'A tri-state', 'An error'], 'A clocked block makes flops only.'],
 ['The case has a default and there is still a latch. Why?', ['Impossible', 'Some output is not written in some branch', 'There is no clock', 'There is no reset'], 'Every output is needed on every path.'],
 ['What is the most reliable prevention?', ['casex', 'A default for every output at the start of the block', 'More tests', 'Nonblocking'], 'No path can be left empty.'],
 ['What trouble does an unwanted latch cause for timing?', ['None', 'The path is open for a whole level, so STA and test get complicated', 'The clock speeds up', 'Hold disappears'], 'Scan test gets harder too.']],
task: 'This ALU-like block contains a latch. Spec: <code>y = 0</code> when <code>op = 3</code>. <code>ok</code> is 1 only for op 0, 1 and 2.',
why: 'How can a latch appear even when there is a default?', refs: [CUM, NPTEL + '.']};

CH_EN[19] = {title: 'Counters and shift registers', goal: 'Almost every design is built from these two pieces.',
steps: [
 {name: 'Counter', h: 'A counter with a limit', html: pre(`assign tc = en && (cnt == N-1);
always @(posedge clk or negedge rst_n)
  if (!rst_n)  cnt <= 0;
  else if (en) cnt <= tc ? 0 : cnt + 1'b1;`) + '<p>Always ask three questions. Is the limit N or N−1? Should tc appear when en = 0? What happens if en pauses at the limit? Most counter bugs are in these.</p>'},
 {name: 'Shift', h: 'What a shift register is for', html: '<ul><li>Serial to parallel and back, as in SPI and UART</li><li>Delaying a signal by N cycles</li><li>Finding a pattern: with the last N bits at hand, the Day 1 detector becomes a single comparator</li></ul>' + pre('sr <= {sr[2:0], din};   // shift left, new bit enters at the LSB') + '<p>For 1011 the FSM needs 3 flops and the shift register 4. The gap grows with longer patterns.</p>'},
 {name: 'LFSR', h: 'An almost random count', html: '<p>Feed the XOR of some bits back into a shift register. A 4-bit LFSR (bits 3 and 2) gives all 15 nonzero values before it repeats.</p>', frames: CH[19].steps[2].arg.frames.map(([a, b]) => [a, b.replace('15 कदम बाद वही शुरुआत।', 'Back at the start after 15 steps.').replace('नई bit', 'New bit')]), after: '<p>If it ever gets stuck at 0000, it stays there for good. So never reset it to zero.</p>'}],
lab: {h: 'Practice: next value of a counter', text: 'The counter runs from 0 to N−1 and starts again.', gen: EN(19, [[/Mod-(\d+) counter अभी (\d+) पर है। en = 1 के साथ (\d+) clocks बाद मान\?/g, 'A mod-$1 counter is at $2. What is its value after $3 clocks with en = 1?']])},
quiz: [
 ['How many flops does a mod-60 counter need?', ['5', '6', '7', '60'], '2 to the power 6 = 64.'],
 ['tc = (cnt == 9) leaves out en, and en pauses at 9 for 5 cycles. The result?', ['tc for one cycle', 'tc stays 1 for more than 5 cycles', 'tc never comes', 'Reset'], 'The next stage may count it several times.'],
 ['What is the longest cycle of a 4-bit LFSR?', ['16', '15', '8', '4'], 'The zero state is left out.'],
 ['What is a correct reset value for an LFSR?', ['0000', 'Any nonzero value', 'xxxx', 'It does not matter'], 'XOR of zeros only gives zero.']],
task: 'Write a mod-10 counter. <code>tc</code> is 1 only when <code>en = 1</code> and <code>cnt = 9</code>.',
why: 'Why must en be part of tc?', refs: [HE + 'counters and shift registers.', NPTEL + '.']};

CH_EN[20] = {title: 'Arbiters: fixed and round robin', goal: 'When several ask for the same thing, who gets it? Buses, memory ports and NoCs all face this question.',
steps: [
 {name: 'Compare', h: 'With fixed priority, someone can starve', html: '<p>req 0, 1 and 3 are on. Press Clock ten or twelve times and compare the counts.</p>', after: '<p>With fixed priority, if req 0 keeps asking, the others never get a turn. This is called <b>starvation</b>.</p>'},
 {name: 'Fixed', h: 'Picking out the lowest 1 bit', html: pre('assign gnt = req & (~req + 1\'b1);') + '<p>Example: req = 1100. ~req + 1 = 0011 + 1 = 0100. The AND gives 0100. This line is often asked in interviews.</p>'},
 {name: 'Round robin', h: 'Search from just after the last winner', html: '<p>Keep the last winner in a register. First pick the lowest request after it. If there is none, pick from all of them.</p>' + pre(`mask    = 1 for the bits after last
masked  = req & mask
gnt     = |masked ? lowest(masked) : lowest(req)`) + '<p><b>Properties worth checking:</b> at most one grant at a time. No grant without a request. If there is a request, there is a grant. And whoever keeps asking gets a turn within N grants.</p>'}],
lab: {h: 'Practice: the next grant', text: '4 requesters, numbered 0 to 3. The search starts right after the last winner and goes round.', gen: EN(20, [[/पिछला grant (\d) को मिला। अब requests: (.*)\. Round robin किसे देगा\?/g, 'The last grant went to $1. Requests now: $2. Who does round robin choose?'], [/खोज का क्रम (.*) है।/g, 'The search order is $1.']])},
quiz: [
 ['req = 4\'b1010. What is req & (~req + 1)?', ['1000', '0010', '1010', '0001'], 'The lowest 1 bit.'],
 ['When is fixed priority fine?', ['Never', 'When one requester’s delay matters most and it does not ask all the time', 'Always', 'With more than 2 requesters'], 'For example, an urgent request that comes only now and then.'],
 ['With round robin over 4 requesters, in the worst case within how many grants does a steady requester get its turn?', ['1', '2', '4', 'Unknown'], 'The other three may come first.'],
 ['The pointer also moved when there was no grant. The effect?', ['None', 'The sharing can become uneven', 'Two grants', 'Deadlock'], 'The pointer should change only on a grant.']],
task: 'Write a 4-way round robin arbiter. <code>gnt</code> is combinational and one-hot. After reset, 0 has the first turn. The pointer changes on every clock with a grant.',
why: 'Why is there no starvation in round robin?', refs: [NPTEL + '.', HE + 'combinational building blocks.']};

CH_EN[21] = {title: 'Parameterized RTL', goal: 'One module, many sizes. And every size brings its own mistakes.',
steps: [
 {name: 'Parameter', h: 'parameter and localparam', html: pre(`module fifo #(
  parameter  WIDTH = 8,
  parameter  DEPTH = 8,
  localparam AW    = $clog2(DEPTH)   // cannot be changed from outside
) ( ... );
  reg [WIDTH-1:0] mem [0:DEPTH-1];
  reg [AW:0]      wptr, rptr;        // one extra bit`) + '<p>Make a value that follows from another parameter a localparam, so nobody can pass a mismatched one. A localparam in the header is a SystemVerilog feature. In older Verilog, write it inside the module.</p>'},
 {name: 'generate', h: 'Copies of hardware', html: pre(`genvar i;
generate
  for (i = 0; i < N; i = i + 1) begin : g_stage
    dff u (.clk(clk), .d(s[i]), .q(s[i+1]));
  end
endgenerate`) + '<p>This loop does not run in time. N copies are made during elaboration. Always name the block, here <code>g_stage</code>, because that is the name you see in the waveform.</p>'},
 {name: 'The corners', h: 'Small values break things', html: '<ul><li><code>$clog2(1) = 0</code>, so <code>[AW-1:0]</code> becomes <code>[-1:0]</code>, which is 2 bits</li><li>With N = 1, <code>sr[N-2:0]</code> makes no sense</li><li>With DEPTH = 6, the pointer does not wrap by itself</li></ul><p>Block bad values in the design, and run at least three sizes in the testbench: the smallest, a common one and an awkward one.</p>' + pre('initial if (DEPTH & (DEPTH-1)) $fatal(1, "DEPTH must be a power of 2");')}],
lab: {h: 'Practice: $clog2 and widths', text: '$clog2 rounds up.', gen: EN(21, [[/2 की घात (\d+) = (\d+), जो (\d+) के बराबर या बड़ी पहली घात है।/g, '2 to the power $1 = $2, the first power that is at least $3.'], ['Memory में कुल कितनी bits?', 'How many bits are in the memory?']])},
quiz: [
 ['$clog2(9)?', ['3', '4', '9', '8'], 'It is more than 8, so 4 bits.'],
 ['When does a generate for loop run?', ['On every clock', 'During elaboration', 'On reset', 'After synthesis'], 'The hardware is fixed before simulation begins.'],
 ['How should you write a derived value (address width)?', ['parameter', 'localparam', '`define', 'reg'], 'It cannot be changed from outside.'],
 ['The module passes with N = 4. What about N = 1?', ['It passes too', 'It must be tested separately', 'Impossible', 'It will not compile'], 'Ranges change at the limits.']],
task: 'Write a module that delays data by N cycles. The testbench runs it with both N = 3 and <b>N = 1</b>. Everything is 0 after reset.',
why: 'Why is it not enough to test a parameterized module at its default values?', refs: [NPTEL + '.', HE + 'parameterized modules.']};

/* ===== Week 5: tools and testbench ===== */
CH_EN[22] = {title: 'Linux command line', goal: 'Nearly all VLSI tools run on Linux. The daily work is finding files, reading logs and joining commands.',
steps: [
 {name: 'Moving around', h: 'Ten commands for every day', html: pre(`pwd              where am I
ls -l            list files
cd rtl           enter a folder,  cd ..  goes up
mkdir -p a/b     make folders
cp x y           copy,  mv x y  rename or move
less run.log     read a long file, q to quit
tail -f run.log  follow a growing log
grep -n ERROR run.log
find . -name "*.v"
chmod +x run.sh  allow it to run`) + '<p>On Windows, install Ubuntu in <b>WSL</b> and you can run all of this on your laptop.</p>'},
 {name: 'Pipe', h: 'Joining small commands', html: '<p>A regression has 500 logs. Which error is most common? Build the command step by step.</p>', frames: [
   [pre('grep -h ERROR logs/*.log'), 'ERROR lines from all logs. -h leaves out the file name.'],
   [pre('grep -h ERROR logs/*.log | sort'), 'Identical lines are now next to each other.'],
   [pre('grep -h ERROR logs/*.log | sort | uniq -c'), 'Each different line with its count in front.'],
   [pre('grep -h ERROR logs/*.log | sort | uniq -c | sort -rn | head -5'), 'The five most frequent errors. Fix these first.']]},
 {name: 'Script', h: 'From commands to a script', html: pre(`#!/bin/bash
set -e                      # stop at the first failure
iverilog -g2012 -o sim fifo8.v tb.v
vvp sim | tee run.log       # to the screen and to a file
grep -q "RESULT PASS" run.log && echo OK || echo FAILED`) + '<p><b>Careful:</b> a file removed with <code>rm -r</code> does not come back. Run the same pattern with <code>ls</code> first.</p>'}],
lab: {h: 'Practice: write the command', text: 'Type the full command.', gen: CMD(22, {
  'grep -n ERROR run.log': ['Lines with ERROR in run.log, with line numbers', '-n shows the line number.'],
  'grep -c ERROR run.log': ['Only the number of lines with ERROR in run.log', '-c gives the count.'],
  'find . -name "*.v"': ['Find all .v files in this folder and the folders inside it', 'Without quotes the shell expands * itself.'],
  'chmod +x run.sh': ['Allow run.sh to be executed', 'x means execute.'],
  'tail -f run.log': ['Follow run.log while the simulation is running', '-f shows new lines as they arrive.'],
  'mv tb.v tb_old.v': ['Rename tb.v to tb_old.v', 'mv both renames and moves.'],
  'tail -n 20 run.log': ['The last 20 lines of run.log', 'tail reads from the end.']})},
quiz: [
 ['Why sort before uniq?', ['It runs faster', 'uniq only joins identical lines that are next to each other', 'It is not needed', 'To prevent errors'], 'It does not see duplicates that are far apart.'],
 ['What does ./sim > run.log 2>&1 do?', ['Saves only errors', 'Puts output and errors in one file', 'Deletes the log', 'Runs in the background'], '2 is stderr and 1 is stdout.'],
 ['grep found nothing. Its exit code?', ['0', '1', '100', 'None'], 'Scripts use this to decide pass or fail.'],
 ['What is a good habit before running rm?', ['Adding sudo', 'Running the same pattern with ls', 'Adding -f', 'Nothing'], 'There is no Recycle Bin in the Linux terminal.']],
why: 'Write the command that finds the most common error in 500 logs, and explain each part.', refs: ['In the terminal: <code>man grep</code> and <code>man find</code>.', '<a href="https://learn.microsoft.com/windows/wsl/install">Microsoft: installing WSL</a>.']};

CH_EN[23] = {title: 'Git branches and commits', goal: 'Git is more than a backup. It tells you which change brought in the bug.',
steps: [
 {name: 'Three places', h: 'Working folder, staging, commit', html: '<p>Follow the journey of one file.</p>', frames: [
   [pre('fifo8.v changed\ngit status  ->  modified'), 'The change is only in your folder.'],
   [pre('git add fifo8.v\ngit status  ->  Changes to be committed'), 'Staging: you chose what goes into the next commit.'],
   [pre('git commit -m "Fix full flag at wrap"'), 'It is now part of the history, on your laptop.'],
   [pre('git push'), 'Now it is on GitHub too.']]},
 {name: 'Branch', h: 'Keep main working at all times', html: pre(`git switch -c fix-full-flag     new branch
... change, add, commit ...
git push -u origin fix-full-flag
# on GitHub: pull request, tests, then merge
git switch main
git pull`) + '<p>Keep one idea per commit. The message should say <b>why</b>: not "update", but "Fix full flag when both pointers wrap".</p><p>Do not commit generated files such as <code>*.vcd</code> and simulation output. List them in <code>.gitignore</code>.</p>'},
 {name: 'Detective work', h: 'Which commit brought the bug', html: pre(`git log --oneline
git diff                  what is not staged yet
git show abc1234          what one commit changed
git restore fifo8.v       drop changes (they do not come back)
git bisect start          find the guilty commit by halving`) + '<p>bisect finds the guilty one among 1000 commits in about 10 tests. It works only if every commit compiles.</p>'}],
lab: {h: 'Practice: write the Git command', text: 'Type the full command.', gen: CMD(23, {
  'git switch -c fix-reset': ['Create a new branch called fix-reset and move to it', '-c means create.'],
  'git add fifo8.v': ['Choose only fifo8.v for the next commit', 'This is called staging.'],
  'git log --oneline': ['A short list of commits, one line each', 'Each line has a short id and the message.'],
  'git diff': ['See what changed but is not staged', 'For staged changes, use git diff --staged.'],
  'git switch main': ['Go back to the main branch', 'Commit your work first.'],
  'git status': ['Which files are changed right now', 'The command you will run most.'],
  'git pull': ['Fetch new commits from GitHub and merge them', 'pull = fetch and merge.']})},
quiz: [
 ['Your laptop died after git commit, but you had not pushed. The work?', ['Is on GitHub', 'Is lost', 'Is in staging', 'Is in your email'], 'A commit is local. Only push sends it out.'],
 ['About how many tests does bisect need for 1024 commits?', ['1024', '512', '10', '2'], 'Each test removes half.'],
 ['Where does waveform.vcd (2 GB) go?', ['Commit it', 'In .gitignore', 'On main', 'In the README'], 'It can be made again.'],
 ['Which is the best commit message?', ['update', 'final final', 'Fix rptr increment on empty read', 'bug'], 'You will still understand it six months later.']],
why: 'Why is it easier to find a bug when each commit holds only one change?', refs: [GIT]};

CH_EN[24] = {title: 'Simulation from a Makefile', goal: 'One word, <code>make</code>, should do the whole job and rebuild only what is needed.',
steps: [
 {name: 'Rules', h: 'Target, prerequisites, recipe', html: pre(`SRC = fifo8.v tb.v

sim: $(SRC)
	iverilog -g2012 -o $@ $^

run: sim
	vvp sim | tee run.log
	@grep -q "RESULT PASS" run.log

clean:
	rm -f sim run.log

.PHONY: run clean`) + '<p>A recipe line must begin with a <b>Tab</b>, not spaces. <code>$@</code> is the target and <code>$^</code> is all the prerequisites.</p>'},
 {name: 'Being smart', h: 'Make looks at the time', html: '<p>A recipe runs only if the target is older than one of its prerequisites.</p>', frames: [
   [pre('fifo8.v 10:00   tb.v 10:05   no sim'), 'make sim: the file does not exist, so it compiles.'],
   [pre('fifo8.v 10:00   tb.v 10:05   sim 10:06'), 'make sim: "up to date". Nothing ran.'],
   [pre('fifo8.v 10:20   tb.v 10:05   sim 10:06'), 'The RTL is newer, so it compiles again.'],
   [pre('make run'), 'run is phony: it runs every time, but sim is rebuilt only when it is old.']]},
 {name: 'Exit code', h: 'Make a failure look like a failure', html: '<p>vvp can print errors and still return 0. Then make is happy and nobody sees the failure. That is why the last line has <code>grep -q "RESULT PASS"</code>: if PASS is not found, make fails.</p><p>For different seeds:</p>' + pre(`run: sim
	vvp sim +seed=$(SEED)

# to run: make run SEED=42`)}],
lab: {h: 'Practice: how many recipes run', text: 'sim depends on rtl.v and tb.v. run (phony) depends on sim. cov.txt depends on run.log, and run.log on sim.', gen: EN(24, [
  [/^(.*) पर कितनी recipes चलेंगी\?$/g, '$1: how many recipes run?'], ['sim नहीं है', 'There is no sim'], ['sim सबसे नया है', 'sim is the newest file'], ['tb.v अभी बदली।', 'tb.v has just changed.'], ['rtl.v अभी बदली, run.log और cov.txt पहले से हैं', 'rtl.v has just changed, and run.log and cov.txt already exist'], ['कुछ नहीं बदला, सब files हैं', 'Nothing changed and all files exist'], ['सिर्फ cov.txt हटाई गई', 'Only cov.txt was deleted'],
  ['sim बनेगा, फिर run चलेगा।', 'sim is built, then run runs.'], ['run phony है, sim को दोबारा नहीं बनाना।', 'run is phony, and sim need not be rebuilt.'], ['सब up to date.', 'Everything is up to date.'], ['सिर्फ sim की recipe.', 'Only the recipe for sim.'], ['sim, फिर run.', 'sim, then run.'], ['sim, run.log, फिर cov.txt.', 'sim, run.log, then cov.txt.'], ['पूरी कड़ी up to date.', 'The whole chain is up to date.'], ['run.log अभी सही है।', 'run.log is still valid.']])},
quiz: [
 ['What is the usual cause of the "missing separator" error?', ['A missing file', 'Spaces instead of a Tab', 'The wrong folder', 'An old make'], 'The editor turned the tab into spaces.'],
 ['Why is clean marked .PHONY?', ['For speed', 'So it runs even if a file called clean exists', 'To hide it', 'It is not needed'], 'Otherwise make takes it for a file that is up to date.'],
 ['The test failed but make reported success. Why?', ['A bug in make', 'The simulator returned exit code 0', 'A wrong Tab', 'It is not phony'], 'Search the log for PASS and fail if it is missing.'],
 ['What does $^ mean?', ['The target', 'The first prerequisite', 'All prerequisites', 'The folder'], '$< is the first prerequisite.']],
why: 'Why must the Makefile search the log for RESULT PASS?', refs: [MAKE]};

CH_EN[25] = {title: 'Self-checking testbench', goal: 'So far I gave you the testbench. Today you write the part that checks.',
steps: [
 {name: 'Four parts', h: 'Every testbench has these', html: '<ol><li><b>Stimulus:</b> who drives the inputs</li><li><b>Reference model:</b> who knows the right answer</li><li><b>Checker:</b> who compares</li><li><b>Report:</b> one clear PASS or FAIL at the end</li></ol><p>In UVM the same things are called sequence, predictor, scoreboard and report. The names change, the work does not.</p>'},
 {name: 'Independent model', h: 'Do not ask the design for its own answer', html: '<div class="two"><div><h4>Weak</h4>' + pre(`if (wr_en && !full)
  count = count + 1;`) + '<p>Here <code>full</code> comes from the design. If the design gets full wrong, the model repeats the same mistake.</p></div><div><h4>Strong</h4>' + pre(`if (wr_en && count != 8)
  count = count + 1;
if (full !== (count == 8))
  bad = 1;`) + '<p>The model keeps its own count and <b>checks</b> full.</p></div></div>'},
 {name: 'Test the checker', h: 'Do not trust a check that has never failed', html: '<p>Put a bug in the design on purpose and see if the testbench catches it. This is called bug injection or mutation testing. In project 1 you will do exactly this with five bugs.</p><p>Compare with <code>!==</code>. With <code>!=</code>, an x gives the result x, and <code>if (x)</code> counts as false. The bug then slips through in silence.</p>'}],
lab: {h: 'Practice: a reference model in your head', text: 'The FIFO starts empty and has depth 4. A write when full and a read when empty are dropped.', gen: EN(25, [['क्रम:', 'Sequence:'], ['अंत में FIFO में कितनी entries हैं?', 'How many entries are in the FIFO at the end?'], ['बची entries:', 'Entries left:'], ['सब पढ़ी जा चुकी हैं।', 'All of them have been read.']])},
quiz: [
 ['Should the reference model read the design’s full signal?', ['Yes, it is easy', 'No, it should count for itself', 'Only in reset', 'It does not matter'], 'Otherwise the design’s mistake enters the model too.'],
 ['In if (q != expected), q = x. What happens?', ['The error is caught', 'The condition is x, so the error is missed', 'Simulation stops', 'q becomes zero'], 'Use !==.'],
 ['The testbench has never caught a bug. What is the first step?', ['Be happy', 'Put a bug in on purpose and see', 'Reduce the tests', 'Turn off coverage'], 'The checker may not be running at all.'],
 ['Around which clock edge is it safe to read outputs?', ['On the same posedge', 'On negedge or just before posedge', 'Any time', 'On reset'], 'Reading at the same moment can cause a race.']],
task: 'Write <code>fifo_check</code>. The testbench runs four FIFOs: one is correct and three have bugs. <code>bad</code> must stay 0 for the correct FIFO, and become 1 and stay 1 for the other three. <code>rdata</code> always shows the oldest entry.',
why: 'Why does your checker not trust the design’s full signal?', refs: [NPTEL + '. Lectures on testbenches.', CUM]};

CH_EN[26] = {title: 'Listing corner cases', goal: 'Bugs live at the edges, not in the middle. Today you learn to list the edges and go there on purpose.',
steps: [
 {name: 'The list', h: 'Five questions that find corner cases', html: '<ol><li><b>Limits:</b> the smallest, the largest, and one beyond?</li><li><b>Together:</b> two events in the same clock?</li><li><b>Nonstop:</b> back to back with no gap?</li><li><b>Wrap:</b> a counter or pointer returns to zero?</li><li><b>In the middle:</b> reset during work, or enable removed?</li></ol><p>These five questions are the first half of the answer to "how would you verify this block?" in an interview.</p>'},
 {name: 'Probability', h: 'When will random get there', html: '<p>In a depth 8 FIFO with write and read both at 50%, full comes only now and then, and both together at full even less often. At depth 1024 it may never happen.</p><p>Three remedies: change the probabilities (more writes first, then more reads), run a smaller version of the design, or write a directed test. And use <b>functional coverage</b> to measure whether you got there.</p>'},
 {name: 'Test plan', h: 'Turn the list into a table', html: '<table class="stack"><thead><tr><th>Feature</th><th>Corner case</th><th>How to get there</th><th>How to check</th></tr></thead><tbody><tr><td>Full</td><td>8th and 9th write</td><td>9 writes, no reads</td><td>full, data unchanged</td></tr><tr><td>Empty</td><td>Read when empty</td><td>Read after reset</td><td>rptr does not move</td></tr><tr><td>Together</td><td>Both when full</td><td>Fill, then both on</td><td>7 entries left</td></tr><tr><td>Wrap</td><td>Wrap twice</td><td>More than 17 writes</td><td>Order is right</td></tr></tbody></table><p>On Saturday, put this table in the README of your FIFO repo.</p>'}],
lab: {h: 'Practice: coverage bins', text: 'In cross coverage every pair is one bin.', gen: EN(26, [[/FIFO की (\d+) हालतें × (\d+) operations, जिनमें (\d+) जोड़ियाँ असंभव हैं। कितने bins भरने हैं\?/g, '$1 FIFO states × $2 operations. Impossible pairs: $3. How many bins must be filled?'], [/कुल (\d+) bins में से (\d+) भरे। Coverage कितने %\? \(पूर्ण संख्या\)/g, '$2 of $1 bins are filled. What is the coverage in %? (whole number)']])},
quiz: [
 ['How can you test full on a depth 1024 FIFO quickly?', ['Skip it', 'Run the same code with depth 8 too', 'Speed up the clock', 'Remove reset'], 'In a parameterized design, a small size shows the corner sooner.'],
 ['Can a corner case remain untested at 100% code coverage?', ['No', 'Yes, the lines ran but that combination never happened', 'Only in a latch', 'Only on an FPGA'], 'Code coverage does not know which situations matter.'],
 ['Which is an example of a "together" corner?', ['A long reset', 'Read and write in the same clock on a full FIFO', 'A slow clock', 'Large data'], 'The bug shows only when both conditions meet.'],
 ['One coverage bin is empty. What is the first question?', ['Shall we delete the bin?', 'Is that situation possible, and if so why did the stimulus not reach it?', 'More seeds?', 'Change the design?'], 'Remove it only if it is impossible, and write down the reason.']],
task: 'This time you write the <b>stimulus</b>. Within 100 clocks, <code>stim</code> must take the FIFO to all 8 corner cases. The testbench names the ones you missed.',
why: 'Why do random tests not reach full on a depth 1024 FIFO, and what will you do about it?', refs: [NPTEL + '. Lectures on testbenches.']};
}
