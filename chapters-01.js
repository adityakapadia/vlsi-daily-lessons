// Week 1: 28 दिसंबर से 1 जनवरी। Key = दिन का number (course.js के क्रम से)
const CH = {};
const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const NPTEL = '<a href="https://nptel.ac.in/courses/106105165/">NPTEL: Hardware Modeling using Verilog</a>, IIT Kharagpur';
const HH = 'पुस्तक: Harris और Harris, <i>Digital Design and Computer Architecture</i>, ';
const RES = `$display("RESULT %s checks=%0d errors=%0d", (errors == 0) ? "PASS" : "FAIL", checks, errors);`;

CH[2] = {title: 'FSM का RTL और reset', goal: 'Reset सही हो तभी FSM का हर अगला कदम भरोसेमंद होता है। आज async और sync reset का फर्क देखेंगे और एक गलत FSM को ठीक करेंगे।',
steps: [
 {name: 'Reset', h: 'Reset किस पल असर करता है', html: '<p><b>Async reset</b> clock का इंतज़ार नहीं करता। <b>Sync reset</b> को flop सिर्फ clock edge पर देखता है। Slider से reset को इतना छोटा करें कि वह दो edges के बीच आ जाए।</p>', w: 'reset',
  after: '<p>Async reset में एक खतरा है: उसका <b>हटना</b> भी clock edge के पास हो सकता है। Flop के लिए यह setup और hold जैसी ही समस्या है, जिसे recovery और removal कहते हैं। इसलिए आम तरीका है: reset तुरंत लगे, पर clock के साथ हटे।</p>'},
 {name: 'RTL', h: 'दोनों का Verilog', html: `<div class="two"><div><h4>Async reset</h4><pre>always @(posedge clk or negedge rst_n)
  if (!rst_n) state &lt;= IDLE;
  else        state &lt;= nxt;</pre><p>Reset sensitivity list में है।</p></div><div><h4>Sync reset</h4><pre>always @(posedge clk)
  if (!rst_n) state &lt;= IDLE;
  else        state &lt;= nxt;</pre><p>Reset data path की logic बन जाता है।</p></div></div><p><b>कौन सा चुनें?</b> Clock शुरू होने से पहले outputs सुरक्षित चाहिए तो async। Reset line पर glitch का डर हो तो sync, क्योंकि वह सिर्फ edge पर देखा जाता है। कई projects में यह team का नियम होता है, इसलिए पूरे design में एक ही शैली रखें।</p>`},
 {name: 'क्या reset करें', h: 'हर flop को reset नहीं चाहिए', html: '<p><b>Control</b> को reset चाहिए: state, counters, valid bits, pointers। <b>Data</b> को अक्सर नहीं: अगर <code>valid = 0</code> है तो data की value कोई नहीं पढ़ता। FIFO की memory इसका अच्छा उदाहरण है।</p><p>एक आम गलती: एक ही always block में कुछ flops को reset देना और कुछ को छोड़ देना। छूटे हुए flop के लिए reset एक enable जैसा बन जाता है। ऐसे flops को अलग block में लिखें।</p><p><b>DV की नज़र से:</b> सिर्फ शुरुआत में reset देना काफी नहीं है। काम के बीच में भी reset दें और देखें कि मशीन साफ़ लौटती है।</p>'}],
lab: {h: 'अभ्यास: FSM में कितने flops', text: 'States की संख्या से flip-flops की संख्या निकालें।', gen() { const n = rnd(3, 40), hot = Math.random() < .35; const a = hot ? n : Math.ceil(Math.log2(n)); return {q: `${n} states, ${hot ? 'one-hot' : 'binary'} encoding। कम से कम कितने flip-flops?`, a, why: hot ? 'One-hot में हर state का अपना एक flop होता है।' : `2 की घात ${a} = ${2 ** a}, जो ${n} के बराबर या बड़ा पहला मान है।`}; }},
quiz: [
 ['Reset pulse दो rising edges के बीच आकर चला गया। कौन सा flop reset होगा?', ['सिर्फ sync', 'सिर्फ async', 'दोनों', 'कोई नहीं'], 1, 'Sync flop reset को सिर्फ edge पर देखता है।'],
 ['Async reset clock edge के बहुत पास हटा। खतरा क्या है?', ['Setup का नाम बदल जाता है', 'Recovery या removal violation से metastability', 'Latch बनता है', 'कुछ नहीं'], 1, 'Reset का हटना भी edge से दूर होना चाहिए।'],
 ['किसे reset न देना आम तौर पर ठीक है?', ['FSM की state', 'FIFO pointers', 'valid bit', 'valid के साथ चलने वाला data register'], 3, 'valid = 0 होने पर data पढ़ा ही नहीं जाता।'],
 ['Simulation में state शुरू से x है। सबसे पहले क्या देखेंगे?', ['Clock frequency', 'Reset लगा या नहीं और सही polarity', 'Output logic', 'Coverage'], 1, 'बिना reset का reg simulation में x से शुरू होता है।'],
 ['Reset का सबसे अच्छा test कौन सा है?', ['शुरुआत में एक बार', 'काम के बीच में भी, अलग-अलग states में', 'Clock बंद करके', 'ज़रूरत नहीं'], 1, 'कई bugs तभी दिखते हैं जब मशीन बीच रास्ते में हो।']],
task: {text: 'इस design में <b>तीन bugs</b> हैं। Spec: IDLE में <code>start</code> मिले तो <code>busy</code> ठीक 4 clocks रहे, फिर <code>done</code> 1 clock, फिर IDLE। Bugs ढूँढकर ठीक करें।',
design: `module timer4 (
  input  wire clk, rst_n, start,
  output wire busy, done
);
  localparam IDLE = 2'd0, RUN = 2'd1, FIN = 2'd2;
  reg [1:0] state;
  reg [2:0] cnt;

  always @(posedge clk or negedge rst_n)
    if (!rst_n) state <= IDLE;
    else case (state)
      IDLE: if (start) state <= RUN;
      RUN: begin
        cnt <= cnt + 1'b1;
        if (cnt == 3'd4) state <= FIN;
      end
      FIN: state <= IDLE;
      default: state <= IDLE;
    endcase

  assign busy = (state != IDLE);
  assign done = (state == FIN);
endmodule`,
tb: `\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0, start = 0;
  wire busy, done;
  integer left = 0, i, checks = 0, errors = 0;
  timer4 dut (.clk(clk), .rst_n(rst_n), .start(start), .busy(busy), .done(done));
  always #5 clk = ~clk;

  // Golden model: left = 5..2 busy, 1 done, 0 idle
  always @(posedge clk or negedge rst_n)
    if (!rst_n) left <= 0;
    else if (left == 0) left <= start ? 5 : 0;
    else left <= left - 1;

  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 600; i = i + 1) begin
      start = ($random & 3) == 0;
      rst_n = (i % 97) != 96;
      @(negedge clk);
      checks = checks + 1;
      if (busy !== (left > 1) || done !== (left == 1)) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t left=%0d busy=%b done=%b", $time, left, busy, done);
      end
    end
    ${RES}
    $finish;
  end
endmodule`},
why: 'तीनों bugs क्या थे और testbench में हर एक कैसे दिखा?', refs: [NPTEL + '. FSM के lectures 23 और 24.', HH + 'sequential logic वाला अध्याय.']};

CH[3] = {title: 'Setup और hold', goal: 'Digital interview का सबसे पक्का विषय। दो सूत्र और एक चित्र काफी हैं, अगर मतलब साफ़ हो।',
steps: [
 {name: 'खिड़की', h: 'Flop को फोटो खींचने के लिए स्थिर data चाहिए', html: '<p>Clock edge कैमरे का shutter है। <b>Setup time</b>: edge से पहले data कितनी देर स्थिर रहे। <b>Hold time</b>: edge के बाद कितनी देर स्थिर रहे। इस खिड़की में data बदला तो flop का output तय नहीं रहता।</p><p>ध्यान दें कि दो अलग सवाल हैं:</p><ul><li><b>Setup:</b> क्या data <b>अगली</b> edge से पहले पहुँच गया? (सबसे धीमा रास्ता)</li><li><b>Hold:</b> क्या नया data इतनी जल्दी आ गया कि <b>इसी</b> edge का पुराना data बिगड़ गया? (सबसे तेज़ रास्ता)</li></ul>'},
 {name: 'Slack', h: 'छहों मान बदलकर slack देखें', html: '<p><b>Setup slack</b> = (T + skew) − setup − (clk-to-Q + logic)<br><b>Hold slack</b> = (clk-to-Q + logic) − skew − hold</p><p>यहाँ skew का मतलब है कि capture clock, launch clock से कितनी देर बाद आता है। एक ही delay slider दोनों रास्तों के लिए है। असली STA setup में सबसे बड़ी और hold में सबसे छोटी delay लेता है।</p>', w: 'timing', after: '<p><b>प्रयोग:</b> पहले setup violation बनाएँ और clock धीमी करके ठीक करें। फिर logic delay 0 और skew 0.5 करके hold violation बनाएँ, और clock period बदलकर देखें। Hold पर उसका <b>कोई असर नहीं</b> होता।</p>'},
 {name: 'इलाज', h: 'Violation कैसे ठीक होती है', html: '<div class="two"><div><h4>Setup violation</h4><ul><li>Logic घटाएँ या pipeline stage डालें</li><li>तेज़ cells लगाएँ</li><li>Clock धीमी करें</li></ul><p>Chip बनने के बाद भी clock धीमी करके चलाया जा सकता है।</p></div><div><h4>Hold violation</h4><ul><li>तेज़ रास्ते में delay buffers डालें</li><li>Clock skew घटाएँ</li></ul><p>Clock धीमी करने से ठीक नहीं होती। इसलिए बनी हुई chip में यह ज़्यादा गंभीर है।</p></div></div>'}],
lab: {h: 'अभ्यास: slack और frequency', text: 'जवाब दशमलव में दें, जैसे -0.3 या 2.5.', gen() { const T = pick([4, 5, 8, 10]), q = pick([.2, .3, .4, .5]), s = pick([.1, .2, .3]), d = r1(T * pick([.5, .6, .7, .8, .9, 1])), sk = pick([0, 0, .2, -.2]), h = pick([.1, .2, .3]), k = rnd(0, 2);
  if (k === 0) { const a = r1(T + sk - s - q - d); return {q: `T = ${T}, clk-to-Q = ${q}, logic = ${d}, setup = ${s}, skew = ${sk} ns. Setup slack कितने ns?`, a, why: `${T} + (${sk}) − ${s} − ${q} − ${d} = ${a} ns`}; }
  if (k === 1) { const m = pick([0, .1, .2]), a = r1(q + m - sk - h); return {q: `clk-to-Q = ${q}, सबसे छोटी logic delay = ${m}, hold = ${h}, skew = ${sk} ns. Hold slack कितने ns?`, a, why: `${q} + ${m} − (${sk}) − ${h} = ${a} ns. Clock period की ज़रूरत नहीं पड़ी।`}; }
  const p = pick([2, 2.5, 4, 5, 8]), qq = .3, ss = .2, l = r1(p - .5); return {q: `clk-to-Q = ${qq}, logic = ${l}, setup = ${ss} ns, skew 0. अधिकतम frequency कितने MHz?`, a: 1000 / p, tol: .6, why: `कम से कम period = ${qq} + ${l} + ${ss} = ${p} ns, इसलिए 1000 / ${p} = ${1000 / p} MHz`}; }},
quiz: [
 ['Hold violation मिला। Clock period दोगुना करने पर?', ['ठीक हो जाएगा', 'कोई फर्क नहीं', 'और बिगड़ेगा', 'Setup violation बनेगा'], 1, 'Hold सूत्र में T है ही नहीं।'],
 ['Capture clock देर से आता है (positive skew)। असर?', ['Setup और hold दोनों बेहतर', 'Setup बेहतर, hold बदतर', 'Setup बदतर, hold बेहतर', 'कोई असर नहीं'], 1, 'Data को ज़्यादा समय मिला, पर पुराने data को भी ज़्यादा देर टिकना है।'],
 ['Hold के लिए STA कौन सी path delay देखता है?', ['सबसे लंबी', 'औसत', 'सबसे छोटी', 'कोई भी'], 2, 'खतरा यह है कि नया data बहुत जल्दी पहुँच जाए।'],
 ['दो flops के बीच सीधी तार है, कोई logic नहीं। किस बात का डर ज़्यादा है?', ['Setup', 'Hold', 'Latch', 'Fan-out'], 1, 'Delay लगभग सिर्फ clk-to-Q है। Shift registers में यही होता है।'],
 ['बनी हुई chip 500 MHz पर fail और 400 MHz पर pass है। सबसे संभावित कारण?', ['Hold violation', 'Setup violation', 'Reset गायब', 'Clock नहीं है'], 1, 'Period बढ़ाने से ठीक होना setup की निशानी है।']],
why: 'Clock धीमी करने से setup ठीक होता है पर hold नहीं। क्यों?', refs: [HH + 'sequential logic की timing वाला भाग.', 'पुस्तक: Weste और Harris, <i>CMOS VLSI Design</i>, sequential circuit design वाला अध्याय.']};

CH[4] = {title: 'Metastability और 2-FF synchronizer', goal: 'जब data किसी दूसरी clock से आता है तो setup और hold की गारंटी नहीं दी जा सकती। तब क्या करें?',
steps: [
 {name: 'समस्या', h: 'पहाड़ी की चोटी पर गेंद', html: '<p>Flop की दो स्थिर अवस्थाएँ हैं, 0 और 1. खिड़की के बीच में data बदले तो वह बीच में अटक सकता है, जैसे चोटी पर रखी गेंद। वह किसी एक तरफ गिरेगी ज़रूर, पर <b>कब</b> और <b>किस तरफ</b>, यह तय नहीं है।</p><p>दो बातें याद रखें: metastability को <b>खत्म नहीं</b> किया जा सकता, सिर्फ उसकी संभावना घटाई जा सकती है। और हर बीतते पल के साथ अटके रहने की संभावना exponential गति से घटती है। इसलिए दवा है <b>समय देना</b>।</p>'},
 {name: '2 flops', h: 'दूसरा flop पहले को एक cycle देता है', html: '<p>नीचे का चित्र आदर्श मामला दिखाता है: हर बदलाव flop 1 पर एक edge और flop 2 पर दो edges बाद आता है। असल में flop 1 किसी edge पर नया या पुराना, कोई भी मान पकड़ सकता है। इसलिए देरी एक cycle कम या ज़्यादा हो सकती है। Bits दबाकर बदलें।</p>', w: 'sync2', after: '<p><b>तीन नियम:</b> दोनों flops के बीच कोई logic नहीं। भेजने वाला signal सीधे flop से निकले, combinational logic से नहीं। एक signal को एक ही जगह synchronize करें, वरना दो copies अलग समय पर बदल सकती हैं।</p>'},
 {name: 'MTBF', h: 'कितने समय में एक बार गड़बड़ होगी', html: '<p>MTBF = e<sup>(t<sub>r</sub>/τ)</sup> / (T<sub>0</sub> × f<sub>clk</sub> × f<sub>data</sub>). यहाँ t<sub>r</sub> settle होने का समय है और τ flop की अपनी गति। t<sub>r</sub> घात में है, इसलिए एक flop जोड़ने का असर बहुत बड़ा होता है।</p>', w: 'mtbf'},
 {name: 'सीमा', h: '2 flops कहाँ काम नहीं आते', html: '<ul><li><b>कई bits का bus:</b> हर bit अलग cycle में पहुँच सकती है। 0111 से 1000 जाते समय बीच में कोई भी मान दिख सकता है। Gray code, handshake या async FIFO चाहिए।</li><li><b>छोटा pulse:</b> तेज़ clock का एक cycle का pulse धीमी clock की दो edges के बीच खो सकता है। Signal को receiving clock के एक period से ज़्यादा, आम तौर पर 1.5 period, रोकें।</li></ul><p><b>DV की नज़र से:</b> साधारण RTL simulation में metastability दिखती ही नहीं। इसलिए CDC के लिए अलग static check tools चलते हैं।</p>'}],
lab: {h: 'अभ्यास: क्या pulse पकड़ा जाएगा', text: 'Receiving clock का period देखकर ज़रूरी चौड़ाई निकालें।', gen() { const f = pick([25, 40, 50, 100, 125, 200, 250]), t = 1000 / f; if (Math.random() < .5) return {q: `Receiving clock ${f} MHz है। 1.5 period के नियम से signal कम से कम कितने ns रुके?`, a: r2x(1.5 * t), why: `Period = 1000 / ${f} = ${t} ns, उसका डेढ़ गुना ${r2x(1.5 * t)} ns.`}; const s = pick([200, 400, 500]), a = Math.ceil(r2x(1.5 * t / (1000 / s))); return {q: `Source clock ${s} MHz, receiving clock ${f} MHz. 1.5 period के लिए source को signal कितने पूरे cycles रोकना है?`, a, why: `${r2x(1.5 * t)} ns ÷ ${1000 / s} ns = ${r2x(1.5 * t * s / 1000)}, ऊपर की ओर पूरा करके ${a}.`}; }},
quiz: [
 ['2-FF synchronizer क्या करता है?', ['Metastability खत्म करता है', 'उसके आगे फैलने की संभावना बहुत घटाता है', 'Data तेज़ करता है', 'Glitch बनाता है'], 1, 'संभावना शून्य नहीं होती, MTBF बहुत बड़ा हो जाता है।'],
 ['8-bit binary counter दूसरी clock में भेजना है। हर bit पर 2 flops लगा दें?', ['हाँ', 'नहीं, bits अलग cycles में पहुँच सकती हैं', 'हाँ, अगर clock तेज़ है', 'सिर्फ 3 flops से'], 1, 'Gray code में एक बार में एक ही bit बदलती है, इसलिए वह सुरक्षित है।'],
 ['दोनों synchronizer flops के बीच logic डालने से क्या बिगड़ता है?', ['कुछ नहीं', 'Settle होने का समय घटता है', 'Reset टूटता है', 'Area घटता है'], 1, 't_r घात में है, इसलिए थोड़ा सा घटना भी MTBF बहुत गिराता है।'],
 ['Synchronizer से ठीक पहले combinational logic है। खतरा?', ['उसके glitch को flop पकड़ सकता है', 'कोई नहीं', 'Latch बनेगा', 'Clock रुकेगी'], 0, 'Async sampling किसी भी पल हो सकती है, glitch के पल भी।'],
 ['RTL simulation PASS है। CDC सुरक्षित है?', ['हाँ', 'नहीं, साधारण RTL simulation metastability नहीं दिखाता', 'हाँ, 1000 tests हों तो', 'Clock एक हो तो भी नहीं'], 1, 'इसलिए structural CDC check अलग से किया जाता है।']],
task: {text: '2-FF synchronizer लिखें। Async, active-low reset से दोनों flops 0 हों।', design: `module sync2 (
  input  wire clk, rst_n, d,
  output wire q
);
  // two flops, no logic between them
endmodule`, tb: `\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0, d = 0, g1, g2;
  wire q;
  integer i, checks = 0, errors = 0;
  sync2 dut (.clk(clk), .rst_n(rst_n), .d(d), .q(q));
  always #5 clk = ~clk;
  always @(posedge clk or negedge rst_n)
    if (!rst_n) {g2, g1} <= 2'b00;
    else        {g2, g1} <= {g1, d};
  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 400; i = i + 1) begin
      d = $random;
      rst_n = (i % 17) != 16;
      #1 checks = checks + 1;
      if (q !== g2) errors = errors + 1;   // checks the async reset
      @(negedge clk);
      checks = checks + 1;
      if (q !== g2) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t q=%b expected=%b", $time, q, g2);
      end
    end
    ${RES}
    $finish;
  end
endmodule`},
why: '2-FF synchronizer 8-bit binary bus के लिए क्यों काफी नहीं है?', refs: ['पुस्तक: Weste और Harris, <i>CMOS VLSI Design</i>, synchronizers वाला भाग.', HH + 'synchronizers वाला भाग.']};

CH[5] = {title: 'Sync FIFO के pointers', goal: 'FIFO आपके project 1 का दिल है। आज सिर्फ pointers और गिनती, कल full और empty.',
steps: [
 {name: 'क्यों', h: 'FIFO एक गोल कतार है', html: '<p>लिखने वाला और पढ़ने वाला हमेशा एक गति से नहीं चलते। FIFO बीच का फर्क सोखता है। अंदर एक memory और दो pointers हैं: <b>wptr</b> अगली लिखने की जगह बताता है और <b>rptr</b> अगली पढ़ने की जगह। Data हिलता नहीं, सिर्फ pointers चलते हैं।</p>'},
 {name: 'चलाएँ', h: 'लिखें, पढ़ें और घुमाव देखें', html: '<p>पाँच बार लिखें, तीन बार पढ़ें, फिर लिखते रहें जब तक W घूमकर शुरुआत पर न आ जाए।</p>', w: 'fifo', after: '<p>Pointer में address से <b>एक bit ज़्यादा</b> है। Depth 8 के लिए address 3 bits का और pointer 4 bits का। नीचे की bits जगह बताती हैं, ऊपर की bit बताती है कि चक्कर सम है या विषम।</p>'},
 {name: 'गिनती', h: 'Entries की संख्या सीधे घटाव से', html: '<p><code>count = wptr - rptr</code>, उतनी ही bits में। Wrap होने पर भी जवाब सही रहता है, क्योंकि unsigned घटाव भी उसी तरह घूमता है। उदाहरण: wptr = 0010 (18वाँ write), rptr = 1101 (13वाँ read). 2 − 13 = −11, और 16 जोड़ने पर <b>5</b>.</p><p>यह तभी सही है जब depth 2 की घात हो। Depth 6 हो तो pointer 5 के बाद खुद 0 पर नहीं आता, उसे हाथ से लाना पड़ता है।</p>'}],
lab: {h: 'अभ्यास: pointers से entries', text: 'Pointer width में एक अतिरिक्त bit शामिल है।', gen() { const p = pick([3, 4, 5]), M = 2 ** p, c = rnd(0, M / 2), r = rnd(0, M - 1), w = (r + c) % M, b = x => x.toString(2).padStart(p, '0'); return {q: `Depth ${M / 2}, wptr = ${b(w)}, rptr = ${b(r)}. कितनी entries हैं?`, a: c, why: `${w} − ${r} = ${w - r}${w < r ? `, wrap के लिए ${M} जोड़ें` : ''}, यानी ${c}.`}; }},
quiz: [
 ['Depth 16 के sync FIFO में आम तौर पर pointer कितने bits का होगा?', ['4', '5', '8', '16'], 1, '4 bits address और 1 अतिरिक्त bit.'],
 ['एक read होने पर memory में क्या होता है?', ['सारा data एक जगह खिसकता है', 'सिर्फ rptr बढ़ता है', 'Entry 0 हो जाती है', 'wptr घटता है'], 1, 'पुराना data तब तक पड़ा रहता है जब तक उस पर नया न लिखा जाए।'],
 ['एक ही clock में एक valid write और एक valid read हुए। count?', ['1 बढ़ेगा', '1 घटेगा', 'वही रहेगा', '0 होगा'], 2, 'दोनों pointers एक-एक बढ़े।'],
 ['Depth 6 है और pointer 3-bit binary counter है। समस्या?', ['कोई नहीं', '5 के बाद 6 पर जाएगा, जो memory के बाहर है', 'Reset नहीं होगा', 'बहुत धीमा होगा'], 1, 'Depth 2 की घात न हो तो wrap खुद लिखना पड़ता है।'],
 ['Pointers को reset ज़रूरी है, memory को नहीं। क्यों?', ['Memory महँगी है', 'Empty FIFO की memory कोई पढ़ता नहीं', 'Memory flop नहीं है', 'यह गलत है'], 1, 'Pointers बराबर हैं तो पुराने data का कोई मतलब नहीं।']],
task: {text: 'Depth 8 FIFO का pointer block लिखें। Testbench सिर्फ जायज़ push और pop देता है।', design: `module fifo_ptr (
  input  wire clk, rst_n, push, pop,
  output reg  [3:0] wptr, rptr,
  output wire [3:0] count
);
  // async reset, wptr moves on push, rptr on pop
endmodule`, tb: `\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0, push = 0, pop = 0;
  wire [3:0] wptr, rptr, count;
  integer w = 0, r = 0, i, checks = 0, errors = 0;
  fifo_ptr dut (.clk(clk), .rst_n(rst_n), .push(push), .pop(pop),
                .wptr(wptr), .rptr(rptr), .count(count));
  always #5 clk = ~clk;
  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 600; i = i + 1) begin
      push = $random; pop = $random;
      if (w - r == 8) push = 0;
      if (w == r) pop = 0;
      @(negedge clk);
      w = w + push; r = r + pop;
      checks = checks + 1;
      if (wptr !== w[3:0] || rptr !== r[3:0] || count !== (w - r)) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t w=%0d r=%0d count=%0d", $time, wptr, rptr, count);
      end
    end
    ${RES}
    $finish;
  end
endmodule`},
why: 'wptr, rptr से छोटा दिख रहा हो तब भी wptr - rptr सही गिनती क्यों देता है?', refs: [NPTEL + '.', HH + 'memory arrays वाला भाग.']};

CH[6] = {title: 'Full और empty', goal: 'FIFO के ज़्यादातर bugs इन्हीं दो signals में होते हैं। आज आप पूरा FIFO लिखेंगे।',
steps: [
 {name: 'उलझन', h: 'Pointers बराबर: भरा या खाली?', html: '<p>पहले <b>3-bit pointers</b> से आठ बार लिखें। FIFO पूरा भर जाता है और pointers फिर बराबर हो जाते हैं, ठीक जैसे खाली होने पर थे। फिर 4-bit चुनकर वही करें।</p>', w: 'fifo', arg: {toggle: true, naive: true}},
 {name: 'शर्तें', h: 'अतिरिक्त bit फैसला करती है', html: '<pre>assign empty = (wptr == rptr);\nassign full  = (wptr[2:0] == rptr[2:0]) &amp;&amp; (wptr[3] != rptr[3]);</pre><p><b>Empty:</b> सब bits बराबर, यानी पढ़ने वाले ने लिखने वाले को पकड़ लिया। <b>Full:</b> जगह वही, पर लिखने वाला एक पूरा चक्कर आगे।</p><p>दूसरा तरीका अलग count register रखना है। वह भी सही है, पर push और pop एक साथ आने पर count न बदलना याद रखना पड़ता है। Pointer वाला तरीका async FIFO तक साथ जाता है।</p>'},
 {name: 'सीमाएँ', h: 'गलत समय के push और pop', html: '<pre>wire do_wr = wr_en &amp;&amp; !full;\nwire do_rd = rd_en &amp;&amp; !empty;</pre><p>आज की spec: full पर write चुपचाप छोड़ दिया जाता है और empty पर read भी। Full पर दोनों एक साथ आएँ, तो read होगा और write छूटेगा, क्योंकि full इस cycle में अभी 1 है। कुछ designs इस write को मान लेते हैं। <b>इसलिए spec पहले, code बाद में।</b></p><h4>जाँचने लायक corner cases</h4><ul><li>खाली से ठीक भरे तक, और एक और write</li><li>भरे से ठीक खाली तक, और एक और read</li><li>Full पर दोनों साथ, empty पर दोनों साथ</li><li>Pointer का कई बार घूमना</li><li>बीच में reset</li></ul>'}],
lab: {h: 'अभ्यास: burst के लिए depth', text: 'Writer burst में लिखता है और reader उसी समय धीमी गति से पढ़ता है। सबसे कम depth निकालें। मानें कि read हर बार बराबर अंतर पर और पूरे होने पर ही गिना जाता है।', gen() { const B = pick([40, 60, 80, 120]), [w, r] = pick([[100, 50], [80, 40], [100, 25], [80, 60], [100, 75], [200, 50]]), a = B - Math.floor(B * r / w); return {q: `Writer ${w} MHz पर लगातार ${B} words लिखता है। Reader ${r} MHz पर पढ़ता है। Depth?`, a, why: `Burst का समय ${B} / ${w} µs है। उतने में reader ${Math.floor(B * r / w)} words पढ़ता है। ${B} − ${Math.floor(B * r / w)} = ${a}. Async FIFO में synchronizer की देरी के लिए कुछ और जगह जोड़ते हैं।`}; }},
quiz: [
 ['Depth 8, wptr = 1010, rptr = 0010. FIFO की हालत?', ['Empty', 'Full', '2 entries', 'गलत अवस्था'], 1, 'नीचे की bits बराबर, ऊपर की अलग।'],
 ['Full पर write और read साथ आए (आज की spec)। अगली हालत?', ['Full', '7 entries', '9 entries', 'Empty'], 1, 'Read हुआ, write छूटा।'],
 ['Empty पर write और read साथ आए (आज की spec)। अगली हालत?', ['Empty', '1 entry', 'Error', '2 entries'], 1, 'Write हुआ, read छूटा।'],
 ['Designer ने full गलती से 7 entries पर दे दिया। कौन सा test पकड़ेगा?', ['Reset test', 'हर random test', 'सिर्फ reads', 'एक test जो 8 words भरकर full की ठीक cycle जाँचे'], 3, 'Data सही आता रहता है, इसलिए सिर्फ data जाँचने वाला test इसे छोड़ सकता है।'],
 ['Scoreboard FIFO की कौन सी बात जाँचता है?', ['Clock frequency', 'Data उसी क्रम में, बिना खोए और बिना दोहराए निकला', 'Area', 'Code coverage'], 1, 'यही FIFO का असली वादा है।']],
task: {text: 'पूरा sync FIFO लिखें। <code>rdata</code> हमेशा सबसे पुरानी entry दिखाए (combinational read). Empty होने पर rdata की जाँच नहीं होती। यह शनिवार के project की शुरुआत है, इसे GitHub पर डालें।', design: `module fifo8 (
  input  wire       clk, rst_n, wr_en, rd_en,
  input  wire [7:0] wdata,
  output wire [7:0] rdata,
  output wire       full, empty
);
  reg [7:0] mem [0:7];
  reg [3:0] wptr, rptr;
  // your code
endmodule`, tb: `\`timescale 1ns/1ps
module tb;
  reg clk = 0, rst_n = 0, wr_en = 0, rd_en = 0;
  reg [7:0] wdata = 0;
  wire [7:0] rdata;
  wire full, empty;
  reg [7:0] model [0:4095];
  integer w = 0, r = 0, i, n, checks = 0, errors = 0;
  fifo8 dut (.clk(clk), .rst_n(rst_n), .wr_en(wr_en), .rd_en(rd_en),
             .wdata(wdata), .rdata(rdata), .full(full), .empty(empty));
  always #5 clk = ~clk;
  task check; begin
    checks = checks + 1;
    if (full !== (w - r == 8) || empty !== (w == r) ||
        (w != r && rdata !== model[r])) begin
      errors = errors + 1;
      if (errors <= 5) $display("ERROR t=%0t entries=%0d full=%b empty=%b rdata=%h", $time, w - r, full, empty, rdata);
    end
  end endtask
  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    #1 check;
    for (i = 0; i < 2000; i = i + 1) begin
      // alternate write-heavy and read-heavy phases to reach full and empty
      wr_en = ((i / 40) % 2) ? (($random & 3) == 0) : (($random & 3) != 0);
      rd_en = ((i / 40) % 2) ? (($random & 3) != 0) : (($random & 3) == 0);
      wdata = $random;
      n = w - r;
      @(negedge clk);
      if (wr_en && n != 8) begin model[w] = wdata; w = w + 1; end
      if (rd_en && n != 0) r = r + 1;
      check;
    end
    ${RES}
    $finish;
  end
endmodule`},
why: 'Pointer में एक अतिरिक्त bit न हो तो full और empty में फर्क क्यों नहीं हो सकता?', refs: [NPTEL + '.', HH + 'memory arrays वाला भाग.']};
function r1(x) { return Math.round(x * 10) / 10; }
function r2x(x) { return Math.round(x * 100) / 100; }
