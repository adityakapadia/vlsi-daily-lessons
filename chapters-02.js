// Weeks 2 से 5: 4 जनवरी से 29 जनवरी (Day 7 से 26)
{
const TB = (decl, body) => '`timescale 1ns/1ps\nmodule tb;\n  integer checks = 0, errors = 0;\n' + decl + '\n' + body + `\n    ${RES}\n    $finish;\n  end\nendmodule`;
const pre = s => `<pre>${esc(s)}</pre>`;
const WH = 'पुस्तक: Weste और Harris, <i>CMOS VLSI Design</i>, ';
const GIT = '<a href="https://git-scm.com/book">Pro Git</a>, free online पुस्तक.', MAKE = '<a href="https://www.gnu.org/software/make/manual/">GNU Make manual</a>.';
const CUM = '<a href="https://rfsoc.mit.edu/6S965/_static/F24/lectures/CummingsSNUG2000SJ_NBA.pdf">Clifford Cummings: nonblocking assignments पर SNUG 2000 paper</a>.';
const cmd = list => () => { const [q, s, why] = pick(list); return {q, s, why}; };

/* ===== Week 2: timing ===== */
CH[7] = {title: 'Setup slack की गणना', goal: 'STA report की हर line वही सूत्र है जो आपने Day 3 में देखा। आज उसे report की तरह पढ़ेंगे।',
steps: [
 {name: 'Report', h: 'Timing report ऊपर से नीचे पढ़ें', html: pre(`clock edge (launch)          0.00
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
slack (MET)                          0.20`) + '<p><b>Slack = required − arrival.</b> पहला column हर cell की delay है, दूसरा अब तक का जोड़। सबसे पहले सबसे बड़ी delay ढूँढें: यहाँ adder. वहीं सुधार का सबसे ज़्यादा फायदा है।</p>'},
 {name: 'प्रयोग', h: 'Slack को शून्य पर लाएँ', html: '<p>Clock period 5 ns रखकर combinational delay बढ़ाएँ और ठीक वह मान ढूँढें जहाँ setup slack 0 हो जाए। वही इस रास्ते की सीमा है।</p>', w: 'timing'},
 {name: 'शब्द', h: 'WNS और TNS', html: '<ul><li><b>WNS</b> (worst negative slack): सबसे खराब रास्ते का slack. बताता है कि समस्या कितनी गहरी है।</li><li><b>TNS</b> (total negative slack): सभी fail हुए endpoints के negative slack का जोड़। बताता है कि समस्या कितनी फैली है।</li></ul><p>WNS −0.3 और TNS −0.3 मतलब एक ही रास्ता खराब है। WNS −0.3 और TNS −400 मतलब architecture या constraints पर दोबारा सोचना है।</p>'}],
lab: {h: 'अभ्यास: report से slack', text: 'Required में से arrival घटाएँ। Negative हो तो minus लगाएँ।', gen() { const T = pick([2, 2.5, 3, 4]), q = pick([.2, .25, .3]), g = [pick([.3, .4, .5]), pick([.6, .8, 1]), pick([.5, .9, 1.4])], u = pick([.05, .1]), s = pick([.1, .15, .2]), ar = r2x(q + g[0] + g[1] + g[2]), rq = r2x(T - u - s), a = r2x(rq - ar); return {q: `Period ${T}, uncertainty ${u}, setup ${s}, clk-to-Q ${q}, gates ${g.join(' + ')} ns. Setup slack?`, a, why: `Arrival ${ar}, required ${T} − ${u} − ${s} = ${rq}. Slack ${a} ns.`}; }},
quiz: [
 ['Arrival 3.2 ns, required 3.0 ns. Slack?', ['+0.2', '−0.2', '6.2', '0'], 1, 'Required − arrival = −0.2, यानी violation.'],
 ['WNS छोटा है पर TNS बहुत बड़ा negative है। मतलब?', ['एक रास्ता खराब है', 'बहुत सारे endpoints थोड़ा-थोड़ा fail हैं', 'Hold की समस्या है', 'Clock नहीं है'], 1, 'TNS सभी fail endpoints का जोड़ है।'],
 ['Clock uncertainty setup slack को?', ['बढ़ाती है', 'घटाती है', 'नहीं बदलती', 'शून्य करती है'], 1, 'Edge जल्दी आ सकती है, इसलिए उपलब्ध समय कम मानते हैं।'],
 ['सबसे पहले किस cell को सुधारेंगे?', ['सबसे पहली', 'सबसे छोटी delay वाली', 'Critical path की सबसे बड़ी delay वाली', 'किसी को भी'], 2, 'जो critical path पर नहीं है उसे तेज़ करने से WNS नहीं बदलता।']],
why: 'एक report में WNS और TNS दोनों क्यों देखते हैं?', refs: [WH + 'sequencing वाला अध्याय.', HH + 'sequential timing.']};

CH[8] = {title: 'Hold violation और उसका इलाज', goal: 'Hold की गलती chip बनने के बाद clock बदलकर ठीक नहीं होती। इसलिए इसे पहले पकड़ना ज़रूरी है।',
steps: [
 {name: 'कहाँ', h: 'सबसे ज़्यादा खतरा सीधे जुड़े flops में', html: '<p>Shift register और scan chain में flops के बीच लगभग कोई logic नहीं होती। Data सिर्फ clk-to-Q में अगले flop तक पहुँच जाता है। ऊपर से अगर capture flop की clock देर से आए, तो नया data पुराने को मिटा देता है।</p><p>नीचे combinational delay 0 और skew 0.5 करें, फिर delay बढ़ाकर slack को ठीक करें।</p>', w: 'timing'},
 {name: 'इलाज', h: 'Delay जोड़ें, पर सही जगह', html: '<p>Hold ठीक करने का आम तरीका तेज़ रास्ते में <b>buffer या delay cell</b> डालना है। दिक्कत यह है कि वही तार किसी धीमे रास्ते का भी हिस्सा हो सकती है। तब hold ठीक होते ही setup बिगड़ जाएगा।</p><p>इसलिए buffer वहाँ डालें जहाँ सिर्फ तेज़ रास्ता जाता हो, अक्सर capture flop के D pin के पास।</p>'},
 {name: 'Corners', h: 'Setup और hold अलग मौसम में बिगड़ते हैं', html: '<p>Setup सबसे कठिन <b>slow corner</b> में होता है, जहाँ cells धीमी हैं। Hold सबसे कठिन <b>fast corner</b> में, जहाँ data बहुत जल्दी दौड़ता है। इसलिए दोनों को सभी ज़रूरी corners पर जाँचा जाता है। Hold fixing आम तौर पर clock tree बनने के बाद होती है, क्योंकि असली skew तभी पता चलता है।</p>'}],
lab: {h: 'अभ्यास: कितने buffers', text: 'पहले hold slack निकालें, फिर देखें कि कितने पूरे buffers चाहिए। Slack ठीक 0 चलेगा।', gen() { const q = pick([.1, .15, .2]), h = pick([.1, .15, .2]), sk = pick([.1, .2, .3]), b = pick([.05, .08, .1]), sl = r2x(q - sk - h), a = sl >= 0 ? 0 : Math.ceil(r2x(-sl / b) - 1e-9); return {q: `clk-to-Q ${q}, logic 0, skew ${sk}, hold ${h} ns. हर buffer ${b} ns का है। कितने buffers?`, a, why: `Slack = ${q} − ${sk} − ${h} = ${sl} ns. ${sl >= 0 ? 'पहले से ठीक है।' : `${r2x(-sl)} ÷ ${b}, ऊपर पूरा करके ${a}.`}`}; }},
quiz: [
 ['Scan chain में hold violations आम क्यों हैं?', ['Clock तेज़ होती है', 'Flops के बीच logic लगभग नहीं होती', 'Reset नहीं होता', 'Flops बड़े होते हैं'], 1, 'Data का रास्ता बहुत छोटा है।'],
 ['Hold buffer गलत जगह डालने का नुकसान?', ['Setup violation बन सकता है', 'Latch बनता है', 'Clock रुकती है', 'कोई नहीं'], 0, 'वही तार धीमे रास्ते में भी हो सकती है।'],
 ['Hold के लिए सबसे कठिन corner?', ['Slow', 'Fast', 'दोनों बराबर', 'Typical'], 1, 'Data सबसे जल्दी वहीं पहुँचता है।'],
 ['Hold fixing clock tree के बाद क्यों?', ['Tool की कमी', 'असली skew तब पता चलता है', 'Area घटाने को', 'Setup की ज़रूरत नहीं रहती'], 1, 'Hold सूत्र में skew सीधा आता है।']],
why: 'Hold buffer डालने से setup कैसे बिगड़ सकता है? एक उदाहरण दें।', refs: [WH + 'sequencing वाला अध्याय.', HH + 'hold time वाला भाग.']};

CH[9] = {title: 'Clock skew और jitter', goal: 'Clock हर flop पर एक साथ नहीं पहुँचती, और हर बार ठीक समय पर भी नहीं।',
steps: [
 {name: 'फर्क', h: 'Skew जगह का फर्क, jitter समय का', html: '<div class="two"><div><h4>Skew</h4><p>एक ही edge दो flops पर अलग समय पहुँचती है। हर cycle में लगभग वही रहता है। Setup और hold दोनों पर असर।</p></div><div><h4>Jitter</h4><p>एक ही जगह पर edge हर cycle थोड़ी आगे-पीछे होती है। Setup अलग-अलग edges के बीच है, इसलिए उस पर सीधा असर। Hold एक ही edge पर है, इसलिए असर बहुत कम।</p></div></div>'},
 {name: 'Skew चलाएँ', h: 'Skew एक को देता है, दूसरे से लेता है', html: '<p>Skew को +0.5 और −0.5 करके दोनों slacks देखें। जितना एक बढ़ता है, ठीक उतना दूसरा घटता है।</p>', w: 'timing', after: '<p><b>Useful skew:</b> अगर एक stage में setup की कमी है और अगली में बचत, तो बीच के flop की clock जानबूझकर देर से दी जाती है। यह उधार है, मुफ़्त समय नहीं: अगली stage का समय उतना ही घटता है और hold फिर जाँचना पड़ता है।</p>'},
 {name: 'Uncertainty', h: 'Clock tree से पहले और बाद', html: '<p>Clock tree बनने से पहले tool को असली skew पता नहीं होता। इसलिए <b>uncertainty</b> में skew का अनुमान, jitter और कुछ margin रखते हैं। Tree बनने के बाद skew असली मानों से आता है, तो uncertainty घटा देते हैं। न घटाएँ तो skew दो बार गिना जाएगा।</p>'}],
lab: {h: 'अभ्यास: skew और jitter के साथ slack', text: 'Setup में jitter घटाएँ और positive skew जोड़ें।', gen() { const T = pick([2, 4, 5]), j = pick([.05, .1, .2]), sk = pick([-.2, -.1, .1, .2, .3]), s = .1, d = r1(T * pick([.7, .8, .9])), a = r2x(T - j + sk - s - d); return {q: `Period ${T}, jitter ${j}, skew ${sk}, setup ${s}, कुल data delay ${d} ns. Setup slack?`, a, why: `${T} − ${j} + (${sk}) − ${s} − ${d} = ${a} ns`}; }},
quiz: [
 ['Jitter का hold पर असर कम क्यों है?', ['Hold में एक ही edge देखी जाती है', 'Jitter छोटा होता है', 'Hold time शून्य है', 'असर कम नहीं है'], 0, 'Launch और capture एक ही edge से हैं, इसलिए उसका खिसकना लगभग कट जाता है।'],
 ['Useful skew से stage 1 को 0.2 ns मिला। Stage 2 का setup slack?', ['0.2 बढ़ा', '0.2 घटा', 'नहीं बदला', 'दोगुना हुआ'], 1, 'Stage 2 अब 0.2 ns देर से शुरू होती है।'],
 ['Clock tree बनने के बाद uncertainty क्यों घटाते हैं?', ['Skew अब सीधे गिना जा रहा है', 'Jitter खत्म हो गया', 'Area के लिए', 'घटाते नहीं'], 0, 'वरना skew दो बार घटेगा।'],
 ['Negative skew (capture जल्दी) से?', ['Setup बेहतर', 'Setup बदतर, hold बेहतर', 'दोनों बदतर', 'दोनों बेहतर'], 1, 'Data के पास कम समय है।']],
why: 'Useful skew को "उधार" क्यों कहा जाता है?', refs: [WH + 'clocking वाले भाग.', HH + 'clock skew.']};

CH[10] = {title: 'Max frequency निकालना', goal: 'Design उतना ही तेज़ है जितना उसका सबसे धीमा रास्ता।',
steps: [
 {name: 'सबसे धीमा', h: 'तीन रास्ते, एक फैसला', html: '<p>हर रास्ते में clk-to-Q और setup मिलाकर 0.5 ns मान लिया गया है। Sliders हिलाएँ और देखें कि सिर्फ लाल रास्ता सुधारने से ही frequency बढ़ती है।</p>', w: 'paths'},
 {name: 'Pipeline', h: 'रास्ता काटना', html: '<p>8 ns की logic को बीच में register डालकर 4 + 4 में बाँटें। Period 8.5 से 4.5 ns हो जाता है, यानी 118 से 222 MHz. दोगुना नहीं हुआ, क्योंकि register का 0.5 ns हर stage में लगता है।</p><p><b>कीमत:</b> एक cycle ज़्यादा latency, ज़्यादा flops और power. बँटवारा असमान हो, जैसे 6 + 2, तो सबसे बड़ा हिस्सा ही सीमा रहेगा।</p><p>Pipeline के साथ चलने वाले control signals, जैसे valid, को भी उतने ही cycles देर करनी पड़ती है। यहाँ bugs बहुत मिलते हैं।</p>'},
 {name: 'अपवाद', h: 'हर रास्ता एक cycle का नहीं', html: '<ul><li><b>False path:</b> असली काम में कभी इस्तेमाल नहीं होता। जैसे दो async clocks के बीच का रास्ता, जिसे synchronizer सँभालता है।</li><li><b>Multicycle path:</b> design खुद गारंटी देता है कि result कई cycles बाद ही पढ़ा जाएगा।</li></ul><p>ये घोषणाएँ tool नहीं जाँचता, वह मान लेता है। गलत लिखी तो timing report साफ़ दिखेगी और chip fail होगी।</p>'}],
lab: {h: 'अभ्यास: MHz निकालें', text: 'सबसे लंबे रास्ते से period, फिर frequency. जवाब पूर्ण संख्या में दें।', gen() { const p = [r1(rnd(10, 60) / 10), r1(rnd(10, 60) / 10), r1(rnd(10, 60) / 10)], o = pick([.3, .4, .5]), m = r1(Math.max(...p) + o), a = Math.floor(1000 / m); return {q: `Register-to-register logic: ${p.join(', ')} ns. clk-to-Q और setup मिलाकर ${o} ns. Max frequency कितने MHz?`, a, tol: 1.01, why: `सबसे लंबा ${Math.max(...p)} + ${o} = ${m} ns. 1000 / ${m} = करीब ${a} MHz.`}; }},
quiz: [
 ['10 ns logic को 5 बराबर stages में बाँटा, register का खर्च 0.5 ns. Period?', ['2.0', '2.5', '10.5', '0.5'], 1, '10/5 + 0.5 = 2.5 ns.'],
 ['Pipeline stage जोड़ने से क्या नहीं सुधरता?', ['Frequency', 'Throughput', 'एक operation की latency', 'Setup slack'], 2, 'एक operation को अब ज़्यादा cycles लगते हैं और register का खर्च भी जुड़ता है।'],
 ['Multicycle path गलती से घोषित हुआ। नतीजा?', ['Tool error देगा', 'Report साफ़, chip fail हो सकती है', 'Area बढ़ेगा', 'कुछ नहीं'], 1, 'Tool घोषणा पर भरोसा करता है।'],
 ['Datapath में एक stage जोड़ी पर valid में नहीं। लक्षण?', ['Valid गलत data के साथ दिखेगा', 'Hold violation', 'Latch', 'Reset fail'], 0, 'Valid एक cycle पहले आएगा।']],
why: 'Pipeline की stages दोगुनी करने पर frequency दोगुनी क्यों नहीं होती?', refs: [HH + 'parallelism और pipelining.', WH + 'sequencing.']};

CH[11] = {title: 'Clock divider और glitch', goal: 'Clock में एक छोटा सा फालतू pulse भी असली edge बन सकता है।',
steps: [
 {name: 'Divider', h: 'दो से भाग देना आसान है', html: pre(`always @(posedge clk or negedge rst_n)
  if (!rst_n) clk2 <= 1'b0;
  else        clk2 <= ~clk2;`) + '<p>Even N के लिए counter से N/2 cycles high और N/2 low रखें। <b>Odd N</b> में 50% duty के लिए आधे cycle की ज़रूरत है, जो सिर्फ posedge से नहीं मिलती। तब posedge वाला signal और उसकी negedge पर ली गई copy को OR करते हैं।</p>'},
 {name: 'Gating', h: 'Clock को AND करना क्यों खतरनाक है', html: '<p>Enable clock के high रहते बदले तो pulse कट जाता है। Latch वाला gate enable को सिर्फ clock के low रहते आगे जाने देता है। Sliders से अधूरा pulse बनाएँ।</p>', w: 'gate'},
 {name: 'सही आदत', h: 'नई clock बनाने से पहले पूछें', html: '<p>FPGA या ASIC, दोनों में बेहतर तरीका अक्सर <b>clock enable</b> है: एक ही clock रखें और flop को हर N cycles में एक बार काम करने दें।</p>' + pre(`always @(posedge clk)
  if (tick) q <= d;   // tick हर N cycles में एक बार`) + '<p>इससे नया clock domain नहीं बनता। Power बचानी हो तो synthesis tool library का integrated clock gating cell लगाता है, जिसमें latch पहले से होता है।</p>'}],
lab: {h: 'अभ्यास: divider की frequency', text: 'Output frequency MHz में दें।', gen() { const f = pick([50, 100, 200, 400]), k = rnd(0, 1); if (k) { const b = rnd(1, 4); return {q: `${f} MHz clock पर एक free-running binary counter है। उसके bit ${b} (LSB = bit 0) की frequency?`, a: r2x(f / 2 ** (b + 1)), why: `Bit ${b}, 2 की घात ${b + 1} = ${2 ** (b + 1)} से भाग देता है।`}; } const N = pick([4, 5, 8, 10]); return {q: `Counter 0 से ${N - 1} तक गिनकर लौटता है, output हर चक्कर में एक pulse देता है। Input ${f} MHz. Output pulses की दर?`, a: f / N, why: `हर ${N} cycles में एक pulse: ${f} / ${N}.`}; }},
quiz: [
 ['सिर्फ AND से clock gating में enable कब बदलना सुरक्षित है?', ['Clock high में', 'Clock low में', 'कभी भी', 'Reset में ही'], 1, 'Low रहते AND का output वैसे भी 0 है।'],
 ['3 से भाग, 50% duty. क्या चाहिए?', ['सिर्फ posedge', 'दोनों edges', 'PLL ही', 'असंभव'], 1, '1.5 cycle high रखना है।'],
 ['Divider की जगह clock enable का मुख्य फायदा?', ['कम bits', 'नया clock domain नहीं बनता', 'तेज़ clock', 'Reset नहीं चाहिए'], 1, 'Timing और CDC सरल रहते हैं।'],
 ['दो clocks के बीच साधारण mux से चुनना?', ['ठीक है', 'Glitch आ सकता है', 'Setup सुधरता है', 'Synthesis नहीं होगा'], 1, 'Select किसी भी clock के high रहते बदल सकता है। Glitch-free mux चाहिए।']],
task: {text: '3 से भाग देने वाला divider लिखें जिसका output 50% duty का हो: 1.5 clock high, 1.5 clock low.', design: `module div3 (
  input  wire clk, rst_n,
  output wire clk_out
);
  // counter on posedge, then a copy on negedge
endmodule`, tb: TB(`  reg clk = 0, rst_n = 0, last = 0;
  wire clk_out;
  integer i, run = 0, seen = 0;
  div3 dut (.clk(clk), .rst_n(rst_n), .clk_out(clk_out));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 600; i = i + 1) begin
      @(clk); #1;                       // look every half cycle
      if (clk_out === last) run = run + 1;
      else begin
        if (seen > 1) begin
          checks = checks + 1;
          if (run != 3) begin
            errors = errors + 1;
            if (errors <= 5) $display("ERROR t=%0t half cycles=%0d", $time, run);
          end
        end
        seen = seen + 1; last = clk_out; run = 1;
      end
    end
    if (checks < 150) errors = errors + 1;`)},
why: 'Clock gating में AND से पहले latch क्यों लगता है?', refs: [WH + 'clock gating वाला भाग.', NPTEL + '.']};

/* ===== Week 3: CDC ===== */
CH[12] = {title: 'MTBF की समझ', goal: 'Synchronizer कितना भरोसेमंद है, यह अंदाज़े से नहीं, संख्या से कहा जाता है।',
steps: [
 {name: 'सूत्र', h: 'घात में बैठा समय', html: '<p>MTBF = e<sup>(t<sub>r</sub>/τ)</sup> / (T<sub>0</sub> f<sub>clk</sub> f<sub>data</sub>)</p><p>f दोगुना करें तो नीचे का हिस्सा दोगुना होता है। पर period आधा होने से t<sub>r</sub> भी लगभग आधा हो जाता है, और असली चोट वहीं लगती है। Clock को 400 से 1000 MHz तक ले जाकर देखें।</p>', w: 'mtbf'},
 {name: 'कितना काफी', h: 'एक chip नहीं, पूरा बेड़ा सोचें', html: '<p>एक synchronizer का MTBF 100 साल हो तो अच्छा लगता है। पर chip में 1000 synchronizers हों, तो chip का MTBF 0.1 साल है। और 10,000 chips बिकें तो करीब हर पाँच मिनट में कहीं न कहीं गड़बड़ होगी।</p><p>MTBF को synchronizers की संख्या और chips की संख्या, दोनों से भाग दें। इसलिए लक्ष्य बहुत बड़ा रखते हैं।</p>'},
 {name: 'कब 3 flops', h: 'तीसरा flop कब', html: '<ul><li>Clock बहुत तेज़ हो</li><li>कम voltage या ठंडे corner पर τ बढ़ता हो</li><li>सुरक्षा वाली application, जैसे automotive</li></ul><p>कीमत सिर्फ एक cycle की latency और एक flop है। Libraries में अक्सर खास synchronizer cells भी होते हैं जिनका τ छोटा होता है।</p>'}],
lab: {h: 'अभ्यास: MTBF का गणित', text: 'साल में जवाब दें।', gen() { const m = pick([1000, 5000, 20000, 100000]), n = pick([10, 50, 100, 200]), c = pick([1, 10, 100]); return {q: `एक synchronizer का MTBF ${m} साल है। हर chip में ${n} synchronizers और कुल ${c} chips हैं। पूरे समूह का MTBF कितने साल?`, a: r2x(m / n / c), why: `${m} ÷ ${n} ÷ ${c} = ${r2x(m / n / c)} साल.`}; }},
quiz: [
 ['MTBF पर सबसे तेज़ असर किसका है?', ['f_data', 'T0', 'Settle होने का समय t_r', 'Reset'], 2, 'वह घात में है।'],
 ['Data rate दोगुनी, बाकी सब वही। MTBF?', ['आधा', 'दोगुना', 'e गुना', 'वही'], 0, 'f_data नीचे सीधे गुणा में है।'],
 ['t_r में एक τ और जोड़ने पर MTBF करीब कितने गुना?', ['2', '2.7', '10', '1.1'], 1, 'e की घात 1.'],
 ['1000 synchronizers वाली chip का MTBF एक की तुलना में?', ['वही', '1000 गुना कम', '1000 गुना ज़्यादा', 'आधा'], 1, 'किसी एक की गड़बड़ भी chip की गड़बड़ है।']],
why: 'एक synchronizer का MTBF 100 साल काफी क्यों नहीं हो सकता?', refs: [WH + 'synchronizers वाला भाग.', HH + 'metastability और synchronizers.']};

CH[13] = {title: 'Pulse synchronizer', goal: 'तेज़ clock का एक cycle का pulse धीमी clock में कैसे पहुँचाएँ, बिना खोए और बिना दोहराए।',
steps: [
 {name: 'समस्या', h: 'Pulse दो edges के बीच खो गया', html: '<p>400 MHz का एक pulse 2.5 ns का है। 50 MHz clock हर 20 ns पर देखती है। सीधे 2-FF लगाने पर ज़्यादातर pulses दिखेंगे ही नहीं। उल्टी दिशा में, धीमे से तेज़, वही pulse कई cycles तक 1 दिखेगा और कई बार गिना जाएगा।</p>'},
 {name: 'Toggle', h: 'Pulse को बदलाव में बदलें', html: '<p>Pulse टिकता नहीं, पर <b>level का बदलना</b> टिकता है। हर कदम देखें।</p>', w: 'frames', arg: {frames: [
   [pre('clk_a:   pulse_a = 1\ntoggle:  0 -> 1'), 'हर pulse पर source का toggle flop पलटता है।'],
   [pre('toggle = 1 (रुका हुआ)\nclk_b flop 1 = 1'), 'Level टिका रहता है, इसलिए clk_b उसे ज़रूर पकड़ेगा।'],
   [pre('flop 1 = 1, flop 2 = 1, flop 3 = 0'), 'दूसरा flop स्थिर मान देता है, तीसरा पिछला मान याद रखता है।'],
   [pre('pulse_b = flop 2 ^ flop 3 = 1'), 'दोनों अलग हैं, यानी अभी बदलाव हुआ। एक cycle का pulse.'],
   [pre('flop 3 = 1, pulse_b = 0'), 'अगले cycle में दोनों बराबर, pulse खत्म।']]}},
 {name: 'सीमा', h: 'Pulses बहुत पास आएँ तो', html: '<p>Toggle दो बार पलटकर वापस वहीं आ गया और clk_b ने बीच में देखा ही नहीं, तो <b>दोनों</b> pulses खो जाएँगे। इसलिए दो pulses के बीच कम से कम करीब 1.5 receiving periods चाहिए। इससे पास आ सकते हैं तो handshake या async FIFO लें।</p><p><b>DV के लिए:</b> assertion लिखें कि source इस दूरी का पालन करता है। Synchronizer खुद शिकायत नहीं करेगा।</p>'}],
lab: {h: 'अभ्यास: pulses के बीच दूरी', text: '1.5 receiving periods के नियम से source cycles निकालें, ऊपर पूरा करके।', gen() { const s = pick([200, 400, 500, 1000]), d = pick([25, 40, 50, 100, 125]), t = r2x(1500 / d), a = Math.ceil(r2x(t * s / 1000)); return {q: `Source ${s} MHz, receiver ${d} MHz. दो pulses के बीच कम से कम कितने source cycles?`, a, why: `1.5 × ${1000 / d} = ${t} ns. एक source cycle ${1000 / s} ns का है, इसलिए ${a}.`}; }},
quiz: [
 ['Toggle synchronizer में receiver pulse कैसे बनाता है?', ['AND से', 'दो लगातार मानों के XOR से', 'Counter से', 'Latch से'], 1, 'बदलाव 0 से 1 हो या 1 से 0, दोनों pulse हैं।'],
 ['Pulse धीमी से तेज़ clock में सीधे 2-FF से भेजा। समस्या?', ['खो जाएगा', 'कई cycles तक 1 दिखेगा', 'Metastability', 'कोई नहीं'], 1, 'Edge detect चाहिए।'],
 ['दो pulses बहुत पास आए। Toggle synchronizer?', ['दोनों पकड़ेगा', 'दोनों खो सकता है', 'Error देगा', 'रुक जाएगा'], 1, 'Toggle वापस पुराने मान पर आ गया।'],
 ['Toggle flop से पहले combinational logic नहीं, पर synchronizer में सीधे जाने वाला signal क्या होना चाहिए?', ['Flop का output', 'Gate का output', 'Input pin', 'Clock'], 0, 'Glitch से बचने के लिए।']],
task: {text: 'Toggle वाला pulse synchronizer लिखें। हर <code>pulse_a</code> पर <code>pulse_b</code> ठीक एक clk_b cycle रहे।', design: `module pulse_sync (
  input  wire clk_a, clk_b, rst_n, pulse_a,
  output wire pulse_b
);
  // clk_a: toggle flop. clk_b: three flops and an XOR
endmodule`, tb: TB(`  reg clk_a = 0, clk_b = 0, rst_n = 0, pulse_a = 0;
  wire pulse_b;
  integer i, sent = 0, got = 0;
  pulse_sync dut (.clk_a(clk_a), .clk_b(clk_b), .rst_n(rst_n),
                  .pulse_a(pulse_a), .pulse_b(pulse_b));
  always #2 clk_a = ~clk_a;
  always #7 clk_b = ~clk_b;
  always @(posedge clk_b) if (rst_n && pulse_b === 1'b1) got = got + 1;`, `  initial begin
    repeat (3) @(negedge clk_b);
    rst_n = 1;
    for (i = 0; i < 200; i = i + 1) begin
      repeat ($random & 3) @(negedge clk_a);
      @(negedge clk_a) pulse_a = 1;
      @(negedge clk_a) pulse_a = 0;
      sent = sent + 1;
      repeat (6) @(negedge clk_b);
      checks = checks + 1;
      if (got != sent) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t sent=%0d got=%0d", $time, sent, got);
        got = sent;
      end
    end`)},
why: 'Pulse की जगह toggle भेजने से क्या फायदा होता है?', refs: [WH + 'synchronizers.', HH + 'synchronizers.']};

CH[14] = {title: 'Handshake crossing', goal: 'पूरा word दूसरी clock में भेजना है। तरीका: word को रोककर रखें, सिर्फ एक bit का संकेत पार कराएँ।',
steps: [
 {name: 'विचार', h: 'Data को sync न करें, रोकें', html: '<p>Source पहले data register में डालता है, फिर <code>req</code> उठाता है। Receiver तक req दो flops में पहुँचता है। तब तक data काफी समय से स्थिर है, इसलिए उसे बिना synchronizer के सीधे पढ़ सकते हैं। Receiver <code>ack</code> लौटाता है, और तब तक source data नहीं छूता।</p>'},
 {name: '4 कदम', h: 'Four-phase handshake', html: '<p>हर कदम पर देखें कि कौन किसका इंतज़ार कर रहा है।</p>', w: 'frames', arg: {frames: [
   [pre('data = A5   req = 0   ack = 0'), 'Source ने data रखा। अभी req नहीं उठाया।'],
   [pre('data = A5   req = 1   ack = 0'), 'req उठा। clk_b की 2 cycles में receiver को दिखेगा।'],
   [pre('data = A5   req = 1   ack = 1   valid_b'), 'Receiver ने data लिया और ack दिया।'],
   [pre('data = A5   req = 0   ack = 1'), 'Source ने ack देखा और req गिराया।'],
   [pre('data = ??   req = 0   ack = 0'), 'Receiver ने ack गिराया। अब नया data रखा जा सकता है।']]}},
 {name: 'कीमत', h: 'सुरक्षित, पर धीमा', html: '<p>Four-phase में चार बार clock पार होती है। <b>Two-phase</b> में req और ack के बदलाव ही संकेत हैं, इसलिए सिर्फ दो पार। Logic थोड़ी मुश्किल, गति लगभग दोगुनी।</p><p>लगातार data भेजना हो तो async FIFO लें। कभी-कभार एक config word भेजना हो तो handshake छोटा और साफ़ है।</p>'}],
lab: {h: 'अभ्यास: एक transfer का समय', text: 'मानें कि हर पार में receiving clock के ठीक 2 cycles लगते हैं और बाकी logic का समय शून्य है।', gen() { const a = pick([4, 5, 10, 20]), b = pick([4, 8, 10, 25]), four = Math.random() < .6; return {q: `clk_a period ${a} ns, clk_b period ${b} ns. एक ${four ? 'four' : 'two'}-phase handshake में कुल कितने ns?`, a: (four ? 4 : 2) * (a + b), why: four ? `req और ack, दोनों उठते और गिरते हैं: 2×(2×${b}) + 2×(2×${a}).` : `req एक बार और ack एक बार: 2×${b} + 2×${a}.`}; }},
quiz: [
 ['Data bus पर synchronizer क्यों नहीं लगाया?', ['महँगा है', 'req दिखने तक data स्थिर है', 'Bus छोटी है', 'गलती है'], 1, 'सिर्फ एक bit पार होती है।'],
 ['Source ने ack से पहले data बदल दिया। खतरा?', ['Receiver गलत word पकड़ सकता है', 'कोई नहीं', 'Deadlock', 'Latch'], 0, 'Data स्थिर रखना protocol की शर्त है।'],
 ['req सीधे combinational logic से निकला है। समस्या?', ['धीमा है', 'Glitch को req माना जा सकता है', 'ack नहीं आएगा', 'कोई नहीं'], 1, 'Receiver glitch को असली request मान लेगा।'],
 ['Handshake की जगह async FIFO कब?', ['कभी नहीं', 'जब लगातार ज़्यादा data भेजना हो', 'जब एक bit भेजनी हो', 'जब clocks एक हों'], 1, 'FIFO हर cycle में word ले सकता है।']],
task: {text: '8-bit word का handshake लिखें। <code>busy</code> 0 हो तब <code>send</code> स्वीकार होता है और अगले cycle से busy 1 रहता है। हर word पर <code>valid_b</code> ठीक एक clk_b cycle रहे। <code>send</code> के बाद <code>data_a</code> बदल सकता है।', design: `module cdc_word (
  input  wire       clk_a, clk_b, rst_n, send,
  input  wire [7:0] data_a,
  output wire       busy,
  output reg  [7:0] data_b,
  output reg        valid_b
);
  // hold the data, cross req and ack through 2 flops
endmodule`, tb: TB(`  reg clk_a = 0, clk_b = 0, rst_n = 0, send = 0;
  reg [7:0] data_a = 0;
  wire busy, valid_b;
  wire [7:0] data_b;
  reg [7:0] q [0:4095];
  integer i, w = 0, r = 0;
  cdc_word dut (.clk_a(clk_a), .clk_b(clk_b), .rst_n(rst_n), .send(send),
                .data_a(data_a), .busy(busy), .data_b(data_b), .valid_b(valid_b));
  always #5  clk_a = ~clk_a;
  always #13 clk_b = ~clk_b;
  always @(negedge clk_b) if (rst_n && valid_b === 1'b1) begin
    checks = checks + 1;
    if (r >= w || data_b !== q[r]) begin
      errors = errors + 1;
      if (errors <= 5) $display("ERROR t=%0t got=%h expected=%h", $time, data_b, q[r]);
    end
    r = r + 1;
  end`, `  initial begin
    repeat (3) @(negedge clk_b);
    rst_n = 1;
    for (i = 0; i < 4000; i = i + 1) begin
      @(negedge clk_a);
      data_a = $random;
      send = (busy === 1'b0) && (($random & 3) == 0);
      if (send) begin q[w] = data_a; w = w + 1; end
    end
    @(negedge clk_a) send = 0;
    repeat (20) @(negedge clk_b);
    if (w < 50 || r != w) begin
      errors = errors + 1;
      $display("ERROR sent=%0d received=%0d", w, r);
    end`)},
why: 'Data bus बिना synchronizer के सुरक्षित क्यों है?', refs: [WH + 'synchronizers और arbiters.', HH + 'synchronizers.']};

CH[15] = {title: 'Multi-bit CDC की गलती', goal: 'हर bit पर synchronizer लगाना काफी क्यों नहीं है, और Gray code क्या बदलता है।',
steps: [
 {name: 'गलती', h: 'Bits एक साथ नहीं पहुँचतीं', html: '<p>हर bit की तार अलग लंबाई की है और हर synchronizer अपना फैसला अलग लेता है। Sampling edge बदलाव के बीच पड़े, तो कुछ bits पुरानी और कुछ नई होंगी। 7 से 8 वाला मामला देखें।</p>', w: 'gray'},
 {name: 'Gray', h: 'एक बार में एक ही bit बदले', html: pre('assign gray = bin ^ (bin >> 1);') + '<p>अब बीच में पढ़ने पर भी जवाब या तो पुराना है या नया, दोनों <b>सही</b> मान हैं। थोड़ा पुराना pointer FIFO को गलत नहीं, सिर्फ सावधान बनाता है।</p><p><b>दो शर्तें:</b> मान एक बार में एक कदम ही बढ़े, और गिनती 2 की घात पर घूमे। Gray value सीधे flop से निकले, XOR के बाद एक register लगाकर।</p>'},
 {name: 'चुनाव', h: 'कौन सा तरीका कब', html: '<ul><li><b>एक control bit:</b> 2-FF</li><li><b>एक cycle का pulse:</b> toggle synchronizer</li><li><b>Counter या pointer:</b> Gray code और 2-FF</li><li><b>कभी-कभार एक word:</b> handshake</li><li><b>लगातार data:</b> async FIFO</li><li><b>काम के दौरान न बदलने वाला config:</b> स्थिर होने के बाद ही पढ़ें और यह नियम लिखकर रखें</li></ul><p>एक और छिपी गलती <b>reconvergence</b> है: दो संबंधित bits अलग-अलग sync होकर आगे एक gate में मिलती हैं। वे अलग cycles में आ सकती हैं।</p>'}],
lab: {h: 'अभ्यास: binary से Gray', text: '4 bits में जवाब लिखें, जैसे 0110.', gen() { const n = rnd(1, 15), b = x => x.toString(2).padStart(4, '0'), g = b(n ^ (n >> 1)); if (Math.random() < .4) return {q: `Gray code ${g} का binary क्या है?`, s: [b(n)], why: `सबसे बाईं bit वही रहती है, फिर हर bit = पिछली binary bit XOR Gray bit: ${b(n)}.`}; return {q: `Binary ${b(n)} का Gray code?`, s: [g], why: `${b(n)} XOR ${b(n >> 1)} = ${g}`}; }},
quiz: [
 ['0111 से 1000 जाते समय binary में कितनी bits बदलती हैं?', ['1', '2', '3', '4'], 3, 'इसलिए बीच में 16 में से कोई भी मान दिख सकता है।'],
 ['Gray pointer कब सुरक्षित नहीं है?', ['जब मान एक से ज़्यादा कदम कूदे', 'जब clock धीमी हो', 'जब depth 16 हो', 'जब reset हो'], 0, 'कई कदम कूदने पर कई bits बदलती हैं।'],
 ['Receiver को Gray pointer का थोड़ा पुराना मान मिला। FIFO?', ['Data खो देगा', 'कुछ देर ज़रूरत से ज़्यादा भरा या खाली मानेगा', 'रुक जाएगा', 'Reset होगा'], 1, 'यह सुरक्षित दिशा की गलती है।'],
 ['दो संबंधित bits अलग synchronizers से गुज़रीं और एक gate में मिलीं। नाम?', ['Race', 'Reconvergence', 'Glitch', 'Fan-out'], 1, 'CDC tools इसे अलग से दिखाते हैं।']],
task: {text: 'Gray output वाला 4-bit counter लिखें। <code>gray</code> सीधे register से निकले।', design: `module gray_cnt (
  input  wire clk, rst_n, en,
  output reg  [3:0] gray
);
  // keep a binary counter, register the Gray code of its next value
endmodule`, tb: TB(`  reg clk = 0, rst_n = 0, en = 0;
  wire [3:0] gray;
  reg [3:0] n = 0, prev = 0, diff;
  integer i;
  gray_cnt dut (.clk(clk), .rst_n(rst_n), .en(en), .gray(gray));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 500; i = i + 1) begin
      en = $random;
      prev = gray;
      @(negedge clk);
      n = n + en;
      diff = gray ^ prev;
      checks = checks + 1;
      if (gray !== (n ^ (n >> 1)) || (diff & (diff - 1)) !== 0) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t n=%0d gray=%b", $time, n, gray);
      end
    end`)},
why: 'Gray pointer थोड़ा पुराना दिखे तब भी FIFO सही क्यों रहता है?', refs: [WH + 'synchronizers.', HH + 'number systems और synchronizers.']};

CH[16] = {title: 'Reset synchronizer', goal: 'Reset तुरंत लगे, पर clock के साथ हटे।',
steps: [
 {name: 'समस्या', h: 'Reset का हटना भी एक crossing है', html: '<p>Async reset clock edge के पास हटे तो कुछ flops इस edge पर काम शुरू करेंगे और कुछ अगली पर। FSM के दो bits अलग cycles में जागें तो मशीन गलत state में पहुँच सकती है। नियम का नाम: <b>recovery</b> (edge से पहले) और <b>removal</b> (edge के बाद).</p>'},
 {name: 'हल', h: 'दो flops, पहला 1 पकड़ता है', html: pre(`always @(posedge clk or negedge arst_n)
  if (!arst_n) {ff2, ff1} <= 2'b00;
  else         {ff2, ff1} <= {ff1, 1'b1};`), w: 'frames', arg: {frames: [
   [pre('arst_n = 0   ff1 = 0   ff2 = 0'), 'Reset लगा। Clock के बिना भी दोनों तुरंत 0.'],
   [pre('arst_n = 1   ff1 = 0   ff2 = 0'), 'Reset हटा, पर अंदर का reset अभी लगा है।'],
   [pre('edge 1:      ff1 = 1   ff2 = 0'), 'ff1 metastable हो सकता है। ff2 का D और Q दोनों 0 थे, इसलिए वह सुरक्षित है।'],
   [pre('edge 2:      ff1 = 1   ff2 = 1'), 'अब अंदर का reset clock के साथ हटा। सब flops एक ही edge से शुरू करेंगे।']]}},
 {name: 'नियम', h: 'हर clock domain का अपना', html: '<ul><li>हर clock domain के लिए अलग reset synchronizer</li><li>Domains किस क्रम में जागें, यह सोचकर तय करें</li><li>Test mode में reset को सीधे pin से नियंत्रित करने का रास्ता रखें</li><li>Reset की line पर कोई combinational logic नहीं, वरना glitch से chip reset हो जाएगी</li></ul>'}],
lab: {h: 'अभ्यास: reset कब हटेगा', text: 'Rising edges 5, 15, 25, ... ns पर हैं (period 10). Clk-to-Q को शून्य मानें।', gen() { const t = rnd(2, 9) * 10 + pick([0, 1, 2, 3, 7, 8, 9]), e = Math.ceil((t - 5) / 10) * 10 + 5; return {q: `arst_n ${t} ns पर हटा। Synchronizer का output किस समय (ns) 1 होगा?`, a: e + 10, why: `पहली edge ${e} ns पर ff1 = 1, दूसरी ${e + 10} ns पर ff2 = 1.`}; }},
quiz: [
 ['Reset synchronizer में पहले flop का D किससे जुड़ा है?', ['arst_n', "1'b1", "1'b0", 'Clock'], 1, 'Reset हटते ही 1 आगे बढ़ता है।'],
 ['Recovery violation कब?', ['Reset लगने पर', 'Reset का हटना अगली edge के बहुत पास हो', 'Clock बंद होने पर', 'Setup में'], 1, 'यह reset के लिए setup जैसा नियम है।'],
 ['दो clock domains हैं। Reset synchronizers?', ['एक काफी', 'हर domain का अपना', 'ज़रूरत नहीं', 'चार'], 1, 'हटना हर clock के हिसाब से होना चाहिए।'],
 ['Clock बंद है और reset लगाना है। क्या यह circuit outputs को reset करेगा?', ['नहीं', 'हाँ, लगना async है', 'दो cycles बाद', 'सिर्फ ff1'], 1, 'सिर्फ हटने के लिए clock चाहिए।']],
task: {text: 'Reset synchronizer लिखें।', design: `module rst_sync (
  input  wire clk, arst_n,
  output wire srst_n
);
endmodule`, tb: TB(`  reg clk = 0, arst_n = 0;
  wire srst_n;
  reg [1:0] g;
  integer i, k;
  rst_sync dut (.clk(clk), .arst_n(arst_n), .srst_n(srst_n));
  always #5 clk = ~clk;
  always @(posedge clk or negedge arst_n)
    if (!arst_n) g <= 2'b00;
    else         g <= {g[0], 1'b1};
  task expect_rst(input e); begin
    checks = checks + 1;
    if (srst_n !== e) begin
      errors = errors + 1;
      if (errors <= 5) $display("ERROR t=%0t srst_n=%b expected=%b", $time, srst_n, e);
    end
  end endtask`, `  initial begin
    repeat (2) @(negedge clk);
    for (i = 0; i < 60; i = i + 1) begin
      #1 arst_n = 1;
      #1 expect_rst(1'b0);              // must not release without a clock
      for (k = 0; k < 4; k = k + 1) begin
        @(negedge clk) expect_rst(g[1]);
      end
      #2 arst_n = 0;
      #1 expect_rst(1'b0);              // must assert at once
      @(negedge clk);
    end`)},
why: 'दूसरे flop को metastability का खतरा क्यों नहीं है?', refs: [WH + 'sequencing.', NPTEL + '.']};

/* ===== Week 4: Verilog ===== */
CH[17] = {title: 'Blocking और nonblocking', goal: 'Verilog interview का सबसे ज़्यादा पूछा जाने वाला सवाल। नियम नहीं, कारण समझें।',
steps: [
 {name: 'Swap', h: 'एक ही code, दो नतीजे', html: '<p>शुरुआत में a = 1, b = 2. एक clock edge के अंदर क्या होता है, कदम-कदम देखें।</p>', w: 'frames', arg: {frames: [
   [pre('Blocking            Nonblocking\na = b;              a <= b;\nb = a;              b <= a;'), 'दोनों से पहले: a = 1, b = 2.'],
   [pre('a = 2, b = 2        a लिखने को 2 (अभी a = 1)'), 'Blocking ने a को तुरंत बदल दिया। Nonblocking ने सिर्फ दाईं तरफ पढ़ी।'],
   [pre('b = a -> 2          b लिखने को 1'), 'Blocking में a की नई value पढ़ी गई, पुरानी 1 खो गई।'],
   [pre('a = 2, b = 2        a = 2, b = 1'), 'Nonblocking में सब updates अंत में एक साथ हुए। यही असली flops करते हैं।']]}},
 {name: 'Region', h: 'Simulator एक पल को हिस्सों में बाँटता है', html: '<p>हर time step में पहले <b>active</b> हिस्सा चलता है: blocking assignments और nonblocking की दाईं तरफ का पढ़ना। फिर <b>NBA</b> हिस्सा: nonblocking के updates. दो always blocks किस क्रम में चलेंगे, यह तय नहीं है। Nonblocking में क्रम से फर्क नहीं पड़ता, क्योंकि सब पढ़ना पहले हो चुका है।</p>'},
 {name: 'नियम', h: 'चार नियम काफी हैं', html: '<ol><li>Clock वाले block में <code>&lt;=</code></li><li>Combinational block में <code>=</code></li><li>एक ही block में दोनों नहीं</li><li>एक signal एक ही always block से लिखा जाए</li></ol><p>Combinational block में <code>&lt;=</code> लिखने पर बीच के मान पुराने पढ़े जाएँगे और simulation hardware से अलग हो सकता है।</p>'}],
lab: {h: 'अभ्यास: clocks के बाद मान', text: 'दोनों lines एक ही always @(posedge clk) block में हैं।', gen() { let a = rnd(0, 3), b = rnd(1, 4); const A = a, B = b, n = rnd(2, 3), nb = Math.random() < .6, op = nb ? '<=' : '='; for (let i = 0; i < n; i++) { if (nb) [a, b] = [b, a + b]; else { a = b; b = a + b; } } return {q: `शुरू में a = ${A}, b = ${B}. Code: a ${op} b;  b ${op} a + b;  ${n} clocks के बाद b?`, a: b, why: nb ? 'दोनों दाईं तरफ पुराने मानों से बनती हैं।' : 'a पहले बदल गया, इसलिए b = नया a + b = 2b.'}; }},
quiz: [
 ['Shift register blocking से, क्रम q1 = d; q2 = q1; q3 = q2; कितने flops?', ['3', '2', '1', '0'], 2, 'd एक ही clock में तीनों तक पहुँचता है, इसलिए तीनों एक जैसे हैं।'],
 ['दो अलग always @(posedge clk) blocks में a = b; और b = a; नतीजा?', ['Swap', 'Simulator के क्रम पर निर्भर', 'दोनों 0', 'Compile error'], 1, 'यह race condition है।'],
 ['Nonblocking में दाईं तरफ कब पढ़ी जाती है?', ['NBA हिस्से में', 'Active हिस्से में, line पर पहुँचते ही', 'अगली clock पर', 'कभी नहीं'], 1, 'सिर्फ लिखना टलता है।'],
 ['$display से <= के ठीक बाद signal छापा। दिखेगा?', ['नई value', 'पुरानी value', 'x', 'z'], 1, 'Update अभी नहीं हुआ। $strobe नई value दिखाता है।']],
task: {text: 'यह 3-stage pipeline गलत चलता है। सिर्फ assignment का तरीका बदलकर ठीक करें, lines का क्रम न बदलें।', design: `module pipe3 (
  input  wire       clk,
  input  wire [7:0] d,
  output reg  [7:0] q
);
  reg [7:0] a, b;
  always @(posedge clk) begin
    a = d;
    b = a;
    q = b;
  end
endmodule`, tb: TB(`  reg clk = 0;
  reg [7:0] d = 0, h1 = 0, h2 = 0, h3 = 0;
  wire [7:0] q;
  integer i;
  pipe3 dut (.clk(clk), .d(d), .q(q));
  always #5 clk = ~clk;`, `  initial begin
    for (i = 0; i < 400; i = i + 1) begin
      @(negedge clk);
      h3 = h2; h2 = h1; h1 = d;
      if (i > 3) begin
        checks = checks + 1;
        if (q !== h3) begin
          errors = errors + 1;
          if (errors <= 5) $display("ERROR t=%0t q=%h expected=%h", $time, q, h3);
        end
      end
      d = $random;
    end`)},
why: 'Nonblocking से race condition क्यों नहीं बनती?', refs: [CUM, NPTEL + '.']};

CH[18] = {title: 'Latch कब बनता है', goal: 'Latch गलती से बनता है, जब combinational code किसी रास्ते पर चुप रह जाता है।',
steps: [
 {name: 'कारण', h: 'चुप्पी का मतलब याद रखना', html: '<div class="two"><div><h4>Latch बनेगा</h4>' + pre(`always @(*)
  if (en) y = d;`) + '<p>en = 0 पर y क्या हो? कुछ नहीं लिखा, इसलिए पुराना मान रखना पड़ेगा।</p></div><div><h4>नहीं बनेगा</h4>' + pre(`always @(posedge clk)
  if (en) q <= d;`) + '<p>यहाँ पुराना मान flop पहले से रखता है। यह enable वाला flop है।</p></div></div>'},
 {name: 'तीन रूप', h: 'जहाँ latch छिपता है', html: '<ul><li><code>if</code> के साथ <code>else</code> नहीं</li><li><code>case</code> में कुछ मान छूटे और <code>default</code> नहीं</li><li>कई outputs में से एक, किसी एक branch में छूट गया। यह सबसे मुश्किल से दिखता है, क्योंकि default तो लिखा है।</li></ul>' + pre(`case (op)
  2'd0: begin y = a; v = 1'b1; end
  2'd1: begin y = b;           end   // v छूट गया
  default: begin y = 0; v = 0; end
endcase`)},
 {name: 'बचाव', h: 'पहली line में default', html: pre(`always @(*) begin
  y = 4'd0;        // हर output का default सबसे ऊपर
  v = 1'b0;
  case (op) ...`) + '<p>SystemVerilog में <code>always_comb</code> लिखें। Tool latch बनने पर warning देता है। Synthesis log में "latch inferred" खोजना हर design की आदत बनाएँ।</p><p>Latch हमेशा बुरा नहीं है: clock gating में जानबूझकर लगाते हैं। बुरा वह है जो बिना इरादे के बना।</p>'}],
lab: {h: 'अभ्यास: कितने latch bits', text: 'हर output की width और किन branches में लिखा गया, यह देखें।', gen() { const o = ['y', 'z', 'v'].map(n => ({n, w: pick([1, 2, 4, 8, 16]), m: Math.random() < .5})), a = o.filter(x => x.m).reduce((s, x) => s + x.w, 0); return {q: `Combinational case. ${o.map(x => `${x.n} (${x.w} bit): ${x.m ? 'एक branch में छूटा' : 'हर branch में लिखा'}`).join('; ')}. कुल latch bits?`, a, why: 'जो output किसी एक भी रास्ते पर छूटता है, उसकी हर bit पर latch बनता है।'}; }},
quiz: [
 ['always @(posedge clk) if (en) q <= d; में else नहीं है। बनेगा?', ['Latch', 'Enable वाला flop', 'Tri-state', 'Error'], 1, 'Clock edge वाला block flop ही देता है।'],
 ['case में default है, फिर भी latch बना। कारण?', ['असंभव', 'कोई output किसी branch में नहीं लिखा', 'Clock नहीं है', 'Reset नहीं है'], 1, 'हर output हर रास्ते पर चाहिए।'],
 ['सबसे भरोसेमंद बचाव?', ['casex', 'Block की शुरुआत में हर output का default', 'ज़्यादा tests', 'Nonblocking'], 1, 'कोई रास्ता खाली रह ही नहीं सकता।'],
 ['अनचाहे latch से timing में क्या मुश्किल?', ['कोई नहीं', 'रास्ता level पर खुलता है, STA और test जटिल होते हैं', 'Clock तेज़ होती है', 'Hold खत्म होता है'], 1, 'Scan test भी मुश्किल हो जाता है।']],
task: {text: 'इस ALU जैसे block में latch है। Spec: <code>op = 3</code> पर <code>y = 0</code>. <code>ok</code> सिर्फ op 0, 1, 2 पर 1 हो।', design: `module alu4 (
  input  wire [1:0] op,
  input  wire [3:0] a, b,
  output reg  [3:0] y,
  output reg        ok
);
  always @(*)
    case (op)
      2'd0: begin y = a + b; ok = 1'b1; end
      2'd1: begin y = a & b; end
      2'd2: begin y = a ^ b; ok = 1'b1; end
      default: ok = 1'b0;
    endcase
endmodule`, tb: TB(`  reg [1:0] op = 0;
  reg [3:0] a = 0, b = 0, e;
  wire [3:0] y;
  wire ok;
  integer i;
  alu4 dut (.op(op), .a(a), .b(b), .y(y), .ok(ok));`, `  initial begin
    for (i = 0; i < 500; i = i + 1) begin
      op = $random; a = $random; b = $random;
      #5;
      e = (op == 0) ? a + b : (op == 1) ? (a & b) : (op == 2) ? (a ^ b) : 4'd0;
      checks = checks + 1;
      if (y !== e || ok !== (op != 3)) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR op=%0d y=%h expected=%h ok=%b", op, y, e, ok);
      end
    end`)},
why: 'default होने पर भी latch कैसे बन सकता है?', refs: [CUM, NPTEL + '.']};

CH[19] = {title: 'Counter और shift register', goal: 'लगभग हर design इन्हीं दो टुकड़ों से बनता है।',
steps: [
 {name: 'Counter', h: 'सीमा वाला counter', html: pre(`assign tc = en && (cnt == N-1);
always @(posedge clk or negedge rst_n)
  if (!rst_n)  cnt <= 0;
  else if (en) cnt <= tc ? 0 : cnt + 1'b1;`) + '<p>तीन सवाल हमेशा पूछें: सीमा N है या N−1? en = 0 पर tc आना चाहिए? सीमा पर en रुका रहे तो क्या हो? ज़्यादातर counter bugs इन्हीं में हैं।</p>'},
 {name: 'Shift', h: 'Shift register के काम', html: '<ul><li>Serial से parallel और उल्टा, जैसे SPI और UART</li><li>Signal को N cycles देर करना</li><li>Pattern पहचानना: पिछली N bits पास में हों तो Day 1 का detector एक comparator बन जाता है</li></ul>' + pre('sr <= {sr[2:0], din};   // बाईं ओर, नई bit LSB में') + '<p>1011 के लिए FSM में 3 flops लगते हैं और shift register में 4. लंबे pattern में फर्क बढ़ता जाता है।</p>'},
 {name: 'LFSR', h: 'लगभग random गिनती', html: '<p>Shift register में कुछ bits का XOR वापस डालें। 4-bit LFSR (bits 3 और 2) सारे 15 nonzero मान देकर दोहराता है।</p>', w: 'frames', arg: {frames: (() => { const f = []; let s = 1; for (let i = 0; i < 16; i++) { f.push([`<p class="align big">${s.toString(2).padStart(4, '0')}</p>`, i === 15 ? '15 कदम बाद वही शुरुआत।' : `नई bit = ${s >> 3 & 1} XOR ${s >> 2 & 1} = ${(s >> 3 ^ s >> 2) & 1}`]); s = (s << 1 & 15) | ((s >> 3 ^ s >> 2) & 1); } return f; })()}, after: '<p>0000 में फँस गया तो हमेशा 0000 रहेगा। इसलिए reset कभी शून्य पर न करें।</p>'}],
lab: {h: 'अभ्यास: counter का अगला मान', text: 'Counter 0 से N−1 तक गिनकर लौटता है।', gen() { const N = pick([5, 6, 10, 12, 60]), v = rnd(0, N - 1), k = rnd(3, 40); return {q: `Mod-${N} counter अभी ${v} पर है। en = 1 के साथ ${k} clocks बाद मान?`, a: (v + k) % N, why: `(${v} + ${k}) mod ${N} = ${(v + k) % N}`}; }},
quiz: [
 ['Mod-60 counter को कितने flops?', ['5', '6', '7', '60'], 1, '2 की घात 6 = 64.'],
 ['tc = (cnt == 9) में en नहीं जोड़ा, और en 9 पर 5 cycles रुका। नतीजा?', ['tc एक cycle', 'tc 5 से ज़्यादा cycles तक 1', 'tc नहीं आएगा', 'Reset'], 1, 'अगला stage इसे कई बार गिन सकता है।'],
 ['4-bit LFSR का सबसे लंबा चक्र?', ['16', '15', '8', '4'], 1, 'शून्य state अलग रहती है।'],
 ['सही reset मान LFSR के लिए?', ['0000', 'कोई भी nonzero', 'xxxx', 'फर्क नहीं पड़ता'], 1, 'शून्य से XOR शून्य ही देता है।']],
task: {text: 'Mod-10 counter लिखें। <code>tc</code> तभी 1 हो जब <code>en = 1</code> और <code>cnt = 9</code>.', design: `module mod10 (
  input  wire clk, rst_n, en,
  output reg  [3:0] cnt,
  output wire tc
);
endmodule`, tb: TB(`  reg clk = 0, rst_n = 0, en = 0;
  wire [3:0] cnt;
  wire tc;
  integer i, n = 0;
  mod10 dut (.clk(clk), .rst_n(rst_n), .en(en), .cnt(cnt), .tc(tc));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 600; i = i + 1) begin
      en = ($random & 3) != 0;
      #1 checks = checks + 1;
      if (cnt !== n || tc !== (en && n == 9)) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t cnt=%0d expected=%0d tc=%b en=%b", $time, cnt, n, tc, en);
      end
      @(negedge clk);
      if (en) n = (n == 9) ? 0 : n + 1;
    end`)},
why: 'tc में en जोड़ना क्यों ज़रूरी है?', refs: [HH + 'counters और shift registers.', NPTEL + '.']};

CH[20] = {title: 'Arbiter: fixed और round robin', goal: 'कई लोग एक ही चीज़ माँगें तो किसे मिले? Bus, memory port और NoC, सबमें यही सवाल है।',
steps: [
 {name: 'तुलना', h: 'Fixed priority में भूखे रहने का खतरा', html: '<p>req 0, 1 और 3 चालू हैं। दस-बारह बार Clock दबाएँ और गिनती की तुलना करें।</p>', w: 'arb', after: '<p>Fixed में req 0 लगातार माँगे तो बाकी को कभी नहीं मिलता। इसे <b>starvation</b> कहते हैं।</p>'},
 {name: 'Fixed', h: 'सबसे छोटी 1 bit निकालना', html: pre('assign gnt = req & (~req + 1\'b1);') + '<p>उदाहरण: req = 1100. ~req + 1 = 0011 + 1 = 0100. AND करने पर 0100. यह line interview में अक्सर पूछी जाती है।</p>'},
 {name: 'Round robin', h: 'पिछले विजेता के बाद से खोजें', html: '<p>एक register में पिछला विजेता रखें। पहले उसके बाद वाली requests में से सबसे छोटी चुनें। कोई न हो तो सभी में से।</p>' + pre(`mask    = last के बाद वाली bits 1
masked  = req & mask
gnt     = |masked ? lowest(masked) : lowest(req)`) + '<p><b>जाँचने लायक properties:</b> एक बार में ज़्यादा से ज़्यादा एक grant. बिना request के grant नहीं। Request हो तो grant ज़रूर। और लगातार माँगने वाले को N बार के अंदर मिले।</p>'}],
lab: {h: 'अभ्यास: अगला grant', text: '4 requesters, नंबर 0 से 3. खोज पिछले विजेता के अगले से शुरू होकर घूमती है।', gen() { const last = rnd(0, 3), m = rnd(1, 15), r = [0, 1, 2, 3].filter(i => m >> i & 1), a = [1, 2, 3, 4].map(k => (last + k) % 4).find(i => r.includes(i)); return {q: `पिछला grant ${last} को मिला। अब requests: ${r.join(', ')}. Round robin किसे देगा?`, a, why: `खोज का क्रम ${[1, 2, 3, 4].map(k => (last + k) % 4).join(', ')} है।`}; }},
quiz: [
 ['req = 4\'b1010 पर req & (~req + 1)?', ['1000', '0010', '1010', '0001'], 1, 'सबसे छोटी 1 bit.'],
 ['Fixed priority कब ठीक है?', ['कभी नहीं', 'जब किसी की देरी सबसे ज़रूरी हो और वह लगातार न माँगे', 'हमेशा', 'जब 2 से ज़्यादा requesters हों'], 1, 'जैसे कभी-कभार आने वाली urgent request.'],
 ['4 requesters के round robin में लगातार माँगने वाले को सबसे बुरे में कितने grants में मिलेगा?', ['1', '2', '4', 'पता नहीं'], 2, 'बाकी तीन पहले आ सकते हैं।'],
 ['Pointer तब भी आगे बढ़ा जब कोई grant नहीं हुआ। असर?', ['कोई नहीं', 'बँटवारा असमान हो सकता है', 'दो grants', 'Deadlock'], 1, 'Pointer सिर्फ grant पर बदलना चाहिए।']],
task: {text: '4-way round robin arbiter लिखें। <code>gnt</code> combinational और one-hot है। Reset के बाद सबसे पहले 0 की बारी है। Grant वाली हर clock पर pointer बदलता है।', design: `module rr4 (
  input  wire clk, rst_n,
  input  wire [3:0] req,
  output wire [3:0] gnt
);
endmodule`, tb: TB(`  reg clk = 0, rst_n = 0;
  reg [3:0] req = 0, e;
  wire [3:0] gnt;
  integer i, k, j, last = 3;
  rr4 dut (.clk(clk), .rst_n(rst_n), .req(req), .gnt(gnt));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 1000; i = i + 1) begin
      req = (i < 100) ? 4'b1111 : $random;
      e = 0;
      for (k = 4; k >= 1; k = k - 1) begin
        j = (last + k) % 4;
        if (req[j]) e = 4'b0001 << j;
      end
      #1 checks = checks + 1;
      if (gnt !== e) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t req=%b gnt=%b expected=%b", $time, req, gnt, e);
      end
      @(negedge clk);
      for (k = 0; k < 4; k = k + 1) if (e[k]) last = k;
    end`)},
why: 'Round robin में starvation क्यों नहीं होती?', refs: [NPTEL + '.', HH + 'combinational building blocks.']};

CH[21] = {title: 'Parameterized RTL', goal: 'एक module, कई आकार। और हर आकार की अपनी गलतियाँ।',
steps: [
 {name: 'Parameter', h: 'parameter और localparam', html: pre(`module fifo #(
  parameter  WIDTH = 8,
  parameter  DEPTH = 8,
  localparam AW    = $clog2(DEPTH)   // बाहर से नहीं बदलता
) ( ... );
  reg [WIDTH-1:0] mem [0:DEPTH-1];
  reg [AW:0]      wptr, rptr;        // एक bit ज़्यादा`) + '<p>जो मान दूसरे parameter से निकलता है उसे localparam रखें, ताकि कोई बेमेल मान न दे सके। Header में localparam SystemVerilog की सुविधा है। पुराने Verilog में इसे module के अंदर लिखें।</p>'},
 {name: 'generate', h: 'Hardware की copies', html: pre(`genvar i;
generate
  for (i = 0; i < N; i = i + 1) begin : g_stage
    dff u (.clk(clk), .d(s[i]), .q(s[i+1]));
  end
endgenerate`) + '<p>यह loop समय में नहीं चलता। Elaboration के समय N copies बन जाती हैं। Block का नाम <code>g_stage</code> रखना ज़रूरी आदत है, waveform में वही दिखता है।</p>'},
 {name: 'कोने', h: 'छोटे मानों पर टूटना', html: '<ul><li><code>$clog2(1) = 0</code>, इसलिए <code>[AW-1:0]</code> बन जाता है <code>[-1:0]</code>, यानी 2 bits</li><li>N = 1 पर <code>sr[N-2:0]</code> का कोई मतलब नहीं रहता</li><li>DEPTH = 6 पर pointer अपने आप नहीं घूमता</li></ul><p>Design में गलत मान रोकें और testbench में कम से कम तीन आकार चलाएँ: सबसे छोटा, आम और बेढंगा।</p>' + pre('initial if (DEPTH & (DEPTH-1)) $fatal(1, "DEPTH 2 की घात हो");')}],
lab: {h: 'अभ्यास: $clog2 और widths', text: '$clog2 ऊपर की ओर पूरा करता है।', gen() { const d = pick([1, 2, 5, 6, 8, 9, 16, 20, 32, 33, 100, 256, 1000, 1024]), w = pick([4, 8, 16, 32]), a = Math.ceil(Math.log2(d)); return Math.random() < .6 ? {q: `$clog2(${d}) = ?`, a, why: `2 की घात ${a} = ${2 ** a}, जो ${d} के बराबर या बड़ी पहली घात है।`} : {q: `WIDTH = ${w}, DEPTH = ${d}. Memory में कुल कितनी bits?`, a: w * d, why: `${w} × ${d}`}; }},
quiz: [
 ['$clog2(9)?', ['3', '4', '9', '8'], 1, '8 से ज़्यादा है, इसलिए 4 bits.'],
 ['generate for loop कब चलता है?', ['हर clock पर', 'Elaboration में', 'Reset पर', 'Synthesis के बाद'], 1, 'Simulation शुरू होने से पहले hardware तय हो जाता है।'],
 ['निकाला हुआ मान (address width) कैसे लिखें?', ['parameter', 'localparam', '`define', 'reg'], 1, 'बाहर से बदला न जा सके।'],
 ['Module N = 4 पर PASS है। N = 1?', ['वह भी PASS', 'अलग से जाँचना होगा', 'असंभव', 'Compile नहीं होगा'], 1, 'सीमा के मानों पर ranges बदल जाते हैं।']],
task: {text: 'Data को N cycles देर करने वाला module लिखें। Testbench इसे N = 3 और <b>N = 1</b>, दोनों पर चलाता है। Reset पर सब 0.', design: `module delay #(
  parameter W = 8,
  parameter N = 3
) (
  input  wire         clk, rst_n,
  input  wire [W-1:0] d,
  output wire [W-1:0] q
);
endmodule`, tb: TB(`  reg clk = 0, rst_n = 0;
  reg [7:0] d = 0, h1 = 0, h2 = 0, h3 = 0;
  wire [7:0] q3;
  wire [3:0] q1;
  integer i;
  delay #(.W(8), .N(3)) u3 (.clk(clk), .rst_n(rst_n), .d(d), .q(q3));
  delay #(.W(4), .N(1)) u1 (.clk(clk), .rst_n(rst_n), .d(d[3:0]), .q(q1));
  always #5 clk = ~clk;`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 400; i = i + 1) begin
      d = $random;
      @(negedge clk);
      h3 = h2; h2 = h1; h1 = d;
      checks = checks + 1;
      if (q3 !== h3 || q1 !== h1[3:0]) begin
        errors = errors + 1;
        if (errors <= 5) $display("ERROR t=%0t q3=%h/%h q1=%h/%h", $time, q3, h3, q1, h1[3:0]);
      end
    end`)},
why: 'Parameterized module को सिर्फ default मान पर जाँचना काफी क्यों नहीं है?', refs: [NPTEL + '.', HH + 'parameterized modules.']};

/* ===== Week 5: tools और testbench ===== */
CH[22] = {title: 'Linux command line', goal: 'VLSI के लगभग सभी tools Linux पर चलते हैं। रोज़ का काम है: file ढूँढना, log पढ़ना और command जोड़ना।',
steps: [
 {name: 'घूमना', h: 'रोज़ के दस commands', html: pre(`pwd              अभी कहाँ हूँ
ls -l            files की सूची
cd rtl           folder में जाएँ,  cd ..  ऊपर
mkdir -p a/b     folders बनाएँ
cp x y           copy,  mv x y  नाम या जगह बदलें
less run.log     लंबी file पढ़ें, q से बाहर
tail -f run.log  चलता हुआ log देखें
grep -n ERROR run.log
find . -name "*.v"
chmod +x run.sh  चलाने की अनुमति`) + '<p>Windows पर <b>WSL</b> में Ubuntu लगाकर यही सब अपने laptop पर चला सकते हैं।</p>'},
 {name: 'Pipe', h: 'छोटे commands जोड़ना', html: '<p>Regression में 500 logs हैं। सबसे आम error कौन सी है? कदम-कदम जोड़ें।</p>', w: 'frames', arg: {frames: [
   [pre('grep -h ERROR logs/*.log'), 'सभी logs से ERROR वाली lines। -h file का नाम हटाता है।'],
   [pre('grep -h ERROR logs/*.log | sort'), 'एक जैसी lines पास-पास आईं।'],
   [pre('grep -h ERROR logs/*.log | sort | uniq -c'), 'हर अलग line के आगे उसकी गिनती।'],
   [pre('grep -h ERROR logs/*.log | sort | uniq -c | sort -rn | head -5'), 'सबसे ज़्यादा बार आने वाली पाँच errors। पहले इन्हीं को ठीक करें।']]}},
 {name: 'Script', h: 'Command की आदत से script तक', html: pre(`#!/bin/bash
set -e                      # पहली गलती पर रुकें
iverilog -g2012 -o sim fifo8.v tb.v
vvp sim | tee run.log       # screen और file दोनों में
grep -q "RESULT PASS" run.log && echo OK || echo FAILED`) + '<p><b>सावधानी:</b> <code>rm -r</code> से हटी file वापस नहीं आती। पहले वही pattern <code>ls</code> से चलाकर देखें।</p>'}],
lab: {h: 'अभ्यास: command लिखें', text: 'पूरा command लिखें।', gen: cmd([
  ['run.log में ERROR वाली lines, line number के साथ', ['grep -n ERROR run.log', 'grep -n "ERROR" run.log', "grep -n 'ERROR' run.log"], '-n line number दिखाता है।'],
  ['run.log में ERROR वाली lines की सिर्फ गिनती', ['grep -c ERROR run.log', 'grep -c "ERROR" run.log', "grep -c 'ERROR' run.log", 'grep ERROR run.log | wc -l'], '-c गिनती देता है।'],
  ['इस folder और अंदर के folders में सभी .v files ढूँढें', ['find . -name "*.v"', "find . -name '*.v'"], 'Quotes न हों तो shell खुद * खोल देता है।'],
  ['run.sh को चलाने की अनुमति दें', ['chmod +x run.sh', 'chmod u+x run.sh'], 'x मतलब execute.'],
  ['चलते simulation का run.log लगातार देखें', ['tail -f run.log', 'tail -F run.log'], '-f नई lines आते ही दिखाता है।'],
  ['tb.v का नाम tb_old.v करें', ['mv tb.v tb_old.v'], 'mv नाम भी बदलता है और जगह भी।'],
  ['run.log की आखिरी 20 lines', ['tail -n 20 run.log', 'tail -20 run.log'], 'tail अंत से पढ़ता है।']])},
quiz: [
 ['uniq से पहले sort क्यों?', ['तेज़ चलता है', 'uniq सिर्फ पास-पास की एक जैसी lines जोड़ता है', 'ज़रूरी नहीं', 'Error रोकने को'], 1, 'दूर की duplicates उसे नहीं दिखतीं।'],
 ['./sim > run.log 2>&1 क्या करता है?', ['सिर्फ errors save', 'Output और errors दोनों एक file में', 'Log मिटाता है', 'Background में चलाता है'], 1, '2 यानी stderr, 1 यानी stdout.'],
 ['grep ने कुछ नहीं पाया। Exit code?', ['0', '1', '100', 'कोई नहीं'], 1, 'Scripts इसी से pass या fail तय करते हैं।'],
 ['rm चलाने से पहले अच्छी आदत?', ['sudo लगाना', 'वही pattern ls से देखना', '-f लगाना', 'कुछ नहीं'], 1, 'Linux terminal में Recycle Bin नहीं है।']],
why: '500 logs में सबसे आम error ढूँढने का command लिखें और हर हिस्सा समझाएँ।', refs: ['Terminal में <code>man grep</code> और <code>man find</code>.', '<a href="https://learn.microsoft.com/windows/wsl/install">Microsoft: WSL install करना</a>.']};

CH[23] = {title: 'Git branch और commit', goal: 'Git सिर्फ backup नहीं है। वह बताता है कि कौन सा बदलाव bug लाया।',
steps: [
 {name: 'तीन जगह', h: 'Working folder, staging, commit', html: '<p>एक file का सफर देखें।</p>', w: 'frames', arg: {frames: [
   [pre('fifo8.v बदली\ngit status  ->  modified'), 'बदलाव सिर्फ आपके folder में है।'],
   [pre('git add fifo8.v\ngit status  ->  Changes to be committed'), 'Staging: अगले commit में क्या जाएगा, यह आपने चुना।'],
   [pre('git commit -m "Fix full flag at wrap"'), 'अब यह इतिहास का हिस्सा है, अपने laptop पर।'],
   [pre('git push'), 'अब GitHub पर भी है।']]}},
 {name: 'Branch', h: 'main हमेशा चलता हुआ रहे', html: pre(`git switch -c fix-full-flag     नई branch
... बदलाव, add, commit ...
git push -u origin fix-full-flag
# GitHub पर pull request, tests, फिर merge
git switch main
git pull`) + '<p>एक commit में एक ही विचार रखें। Message बताए कि <b>क्यों</b>: "update" नहीं, "Fix full flag when both pointers wrap".</p><p>Generated files, जैसे <code>*.vcd</code> और simulation output, commit न करें। उन्हें <code>.gitignore</code> में लिखें।</p>'},
 {name: 'जासूसी', h: 'Bug किस commit से आया', html: pre(`git log --oneline
git diff                  जो अभी stage नहीं हुआ
git show abc1234          एक commit में क्या बदला
git restore fifo8.v       बदलाव छोड़ें (वापस नहीं आएँगे)
git bisect start          आधा-आधा करके दोषी commit ढूँढें`) + '<p>bisect 1000 commits में से दोषी को करीब 10 tests में ढूँढ लेता है। यह तभी काम करता है जब हर commit compile होता हो।</p>'}],
lab: {h: 'अभ्यास: Git command लिखें', text: 'पूरा command लिखें।', gen: cmd([
  ['fix-reset नाम की नई branch बनाकर उस पर जाएँ', ['git switch -c fix-reset', 'git checkout -b fix-reset'], '-c मतलब create.'],
  ['सिर्फ fifo8.v को अगले commit के लिए चुनें', ['git add fifo8.v'], 'इसे staging कहते हैं।'],
  ['Commits की छोटी सूची, हर commit एक line में', ['git log --oneline'], 'हर line में छोटा id और message.'],
  ['जो बदला पर stage नहीं हुआ, वह देखें', ['git diff'], 'Staged बदलाव के लिए git diff --staged.'],
  ['main branch पर लौटें', ['git switch main', 'git checkout main'], 'पहले अपना काम commit कर लें।'],
  ['अभी कौन सी files बदली हैं', ['git status', 'git status -s'], 'सबसे ज़्यादा चलने वाला command.'],
  ['GitHub से नए commits लाकर मिलाएँ', ['git pull'], 'pull = fetch और merge.']])},
quiz: [
 ['git commit के बाद laptop खराब हुआ, push नहीं किया था। काम?', ['GitHub पर है', 'खो गया', 'Staging में है', 'Email में है'], 1, 'Commit local है, push से ही बाहर जाता है।'],
 ['1024 commits में bisect को करीब कितने tests?', ['1024', '512', '10', '2'], 2, 'हर test आधे हटाता है।'],
 ['waveform.vcd (2 GB) कहाँ?', ['Commit करें', '.gitignore में', 'main पर', 'README में'], 1, 'उसे दोबारा बनाया जा सकता है।'],
 ['सबसे अच्छा commit message?', ['update', 'final final', 'Fix rptr increment on empty read', 'bug'], 2, 'छह महीने बाद भी समझ आएगा।']],
why: 'एक commit में एक ही बदलाव रखने से bug ढूँढना आसान क्यों होता है?', refs: [GIT]};

CH[24] = {title: 'Makefile से simulation', goal: 'एक शब्द, <code>make</code>, से पूरा काम चले और सिर्फ ज़रूरी हिस्सा दोबारा बने।',
steps: [
 {name: 'नियम', h: 'Target, ज़रूरतें, तरीका', html: pre(`SRC = fifo8.v tb.v

sim: $(SRC)
	iverilog -g2012 -o $@ $^

run: sim
	vvp sim | tee run.log
	@grep -q "RESULT PASS" run.log

clean:
	rm -f sim run.log

.PHONY: run clean`) + '<p>Recipe की line <b>Tab</b> से शुरू होनी चाहिए, spaces से नहीं। <code>$@</code> target है और <code>$^</code> सारी ज़रूरतें।</p>'},
 {name: 'समझदारी', h: 'Make समय देखता है', html: '<p>Target किसी ज़रूरत से पुराना हो तभी recipe चलती है।</p>', w: 'frames', arg: {frames: [
   [pre('fifo8.v 10:00   tb.v 10:05   sim नहीं है'), 'make sim: file है ही नहीं, इसलिए compile होगा।'],
   [pre('fifo8.v 10:00   tb.v 10:05   sim 10:06'), 'make sim: "up to date". कुछ नहीं चला।'],
   [pre('fifo8.v 10:20   tb.v 10:05   sim 10:06'), 'RTL नया है, इसलिए दोबारा compile होगा।'],
   [pre('make run'), 'run phony है: हर बार चलता है, पर sim तभी बनेगा जब पुराना हो।']]}},
 {name: 'Exit code', h: 'Fail को fail दिखाएँ', html: '<p>vvp errors छापकर भी 0 लौटा सकता है। तब make खुश रहेगा और कोई fail नहीं देखेगा। इसलिए आखिरी line में <code>grep -q "RESULT PASS"</code> है: PASS न मिला तो make fail होगा।</p><p>अलग seeds के लिए:</p>' + pre(`run: sim
	vvp sim +seed=$(SEED)

# चलाएँ: make run SEED=42`)}],
lab: {h: 'अभ्यास: कितनी recipes चलेंगी', text: 'sim, rtl.v और tb.v पर निर्भर है। run (phony), sim पर निर्भर है। cov.txt, run.log पर निर्भर है और run.log, sim पर।', gen() { const c = pick([['sim नहीं है। make run', 2, 'sim बनेगा, फिर run चलेगा।'], ['sim सबसे नया है। make run', 1, 'run phony है, sim को दोबारा नहीं बनाना।'], ['sim सबसे नया है। make sim', 0, 'सब up to date.'], ['tb.v अभी बदली। make sim', 1, 'सिर्फ sim की recipe.'], ['tb.v अभी बदली। make run', 2, 'sim, फिर run.'], ['rtl.v अभी बदली, run.log और cov.txt पहले से हैं। make cov.txt', 3, 'sim, run.log, फिर cov.txt.'], ['कुछ नहीं बदला, सब files हैं। make cov.txt', 0, 'पूरी कड़ी up to date.'], ['सिर्फ cov.txt हटाई गई। make cov.txt', 1, 'run.log अभी सही है।']]); return {q: `${c[0]} पर कितनी recipes चलेंगी?`, a: c[1], why: c[2]}; }},
quiz: [
 ['"missing separator" error का आम कारण?', ['File नहीं है', 'Tab की जगह spaces', 'गलत folder', 'पुराना make'], 1, 'Editor tab को spaces में बदल देता है।'],
 ['clean को .PHONY क्यों?', ['तेज़ी के लिए', 'clean नाम की file हो तो भी चले', 'Hide करने को', 'ज़रूरी नहीं'], 1, 'वरना make उसे file समझकर up to date मानेगा।'],
 ['Test fail है पर make सफल दिखा। कारण?', ['Make का bug', 'Simulator ने exit code 0 लौटाया', 'Tab गलत', 'Phony नहीं'], 1, 'Log में PASS जाँचकर fail कराएँ।'],
 ['$^ का मतलब?', ['Target', 'पहली ज़रूरत', 'सारी ज़रूरतें', 'Folder'], 2, '$< पहली ज़रूरत है।']],
why: 'Makefile में log के अंदर RESULT PASS खोजना क्यों ज़रूरी है?', refs: [MAKE]};

CH[25] = {title: 'Self-checking testbench', goal: 'अब तक testbench मैं दे रहा था। आज जाँचने वाला हिस्सा आप लिखेंगे।',
steps: [
 {name: 'चार हिस्से', h: 'हर testbench में यही होता है', html: '<ol><li><b>Stimulus:</b> input कौन देता है</li><li><b>Reference model:</b> सही जवाब कौन जानता है</li><li><b>Checker:</b> तुलना कौन करता है</li><li><b>Report:</b> अंत में एक साफ़ PASS या FAIL</li></ol><p>UVM में यही चीज़ें sequence, predictor, scoreboard और report बन जाती हैं। नाम बदलते हैं, काम नहीं।</p>'},
 {name: 'आज़ाद model', h: 'Design से उसका जवाब न पूछें', html: '<div class="two"><div><h4>कमज़ोर</h4>' + pre(`if (wr_en && !full)
  count = count + 1;`) + '<p>यहाँ <code>full</code> design से आया। Design ने full गलत दिया तो model भी वही गलती दोहराएगा।</p></div><div><h4>मज़बूत</h4>' + pre(`if (wr_en && count != 8)
  count = count + 1;
if (full !== (count == 8))
  bad = 1;`) + '<p>Model अपनी गिनती खुद रखता है और full को <b>जाँचता</b> है।</p></div></div>'},
 {name: 'Checker को जाँचें', h: 'जो कभी fail नहीं हुआ, उस पर भरोसा नहीं', html: '<p>Design में जानबूझकर bug डालें और देखें कि testbench पकड़ता है या नहीं। इसे bug injection या mutation testing कहते हैं। Project 1 में आपको यही पाँच bugs के साथ करना है।</p><p>तुलना में <code>!==</code> इस्तेमाल करें। <code>!=</code> में x आए तो नतीजा x होता है, और <code>if (x)</code> झूठ माना जाता है। यानी bug चुपचाप निकल जाएगा।</p>'}],
lab: {h: 'अभ्यास: दिमाग़ में reference model', text: 'FIFO खाली से शुरू होता है और depth 4 है। Full पर write और empty पर read छूट जाते हैं।', gen() { const q = [], ops = []; let n = 1; for (let i = 0; i < 9; i++) { if (Math.random() < .62) { ops.push('W' + n); if (q.length < 4) q.push(n); n++; } else { ops.push('R'); q.shift(); } } return {q: `क्रम: ${ops.join(' ')}. अंत में FIFO में कितनी entries हैं?`, a: q.length, why: q.length ? `बची entries: ${q.join(', ')}.` : 'सब पढ़ी जा चुकी हैं।'}; }},
quiz: [
 ['Reference model को design का full signal पढ़ना चाहिए?', ['हाँ, आसान है', 'नहीं, उसे खुद गिनना चाहिए', 'सिर्फ reset में', 'फर्क नहीं'], 1, 'वरना design की गलती model में भी आ जाएगी।'],
 ['if (q != expected) में q = x. क्या होगा?', ['Error पकड़ी जाएगी', 'Condition x है, इसलिए error छूट जाएगी', 'Simulation रुकेगा', 'q शून्य होगा'], 1, '!== इस्तेमाल करें।'],
 ['Testbench ने आज तक कोई bug नहीं पकड़ा। पहला कदम?', ['खुश हों', 'जानबूझकर bug डालकर देखें', 'Tests घटाएँ', 'Coverage बंद करें'], 1, 'हो सकता है checker चल ही न रहा हो।'],
 ['Outputs को clock की किस edge के आसपास पढ़ना सुरक्षित है?', ['उसी posedge पर', 'negedge पर या posedge से थोड़ा पहले', 'कभी भी', 'Reset पर'], 1, 'उसी पल पढ़ने पर race हो सकती है।']],
task: {text: '<code>fifo_check</code> लिखें। Testbench चार FIFO चलाता है: एक सही और तीन में bugs हैं। सही FIFO पर <code>bad</code> 0 रहे, बाकी तीनों पर 1 हो जाए और 1 ही रहे। <code>rdata</code> हमेशा सबसे पुरानी entry दिखाता है।', design: `module fifo_check (
  input  wire       clk, rst_n, wr_en, rd_en,
  input  wire [7:0] wdata, rdata,
  input  wire       full, empty,
  output reg        bad
);
  // keep your own model: at every posedge compare first, then advance it
endmodule`, tb: `\`timescale 1ns/1ps
module fifo_dut #(parameter BUG = 0) (
  input  wire       clk, rst_n, wr_en, rd_en,
  input  wire [7:0] wdata,
  output wire [7:0] rdata,
  output wire       full, empty
);
  reg [7:0] mem [0:7];
  reg [3:0] w, r;
  wire [3:0] n = w - r;
  assign empty = (n == 0);
  assign full  = (BUG == 1) ? (n >= 7) : (n == 8);
  assign rdata = mem[r[2:0]];
  wire do_w = wr_en && (!full || BUG == 2);
  wire do_r = rd_en && !empty && !(BUG == 3 && do_w && n == 5);
  always @(posedge clk or negedge rst_n)
    if (!rst_n) begin w <= 0; r <= 0; end
    else begin
      if (do_w) begin mem[w[2:0]] <= wdata; w <= w + 1'b1; end
      if (do_r) r <= r + 1'b1;
    end
endmodule

` + TB(`  reg clk = 0, rst_n = 0, wr_en = 0, rd_en = 0;
  reg [7:0] wdata = 0;
  wire [3:0] bad;
  integer i, k;
  always #5 clk = ~clk;
  genvar g;
  generate for (g = 0; g < 4; g = g + 1) begin : t
    wire [7:0] rdata; wire full, empty;
    fifo_dut #(.BUG(g)) d (.clk(clk), .rst_n(rst_n), .wr_en(wr_en), .rd_en(rd_en),
      .wdata(wdata), .rdata(rdata), .full(full), .empty(empty));
    fifo_check c (.clk(clk), .rst_n(rst_n), .wr_en(wr_en), .rd_en(rd_en),
      .wdata(wdata), .rdata(rdata), .full(full), .empty(empty), .bad(bad[g]));
  end endgenerate`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    for (i = 0; i < 2000; i = i + 1) begin
      wr_en = ((i / 40) % 2) ? (($random & 3) == 0) : (($random & 3) != 0);
      rd_en = ((i / 40) % 2) ? (($random & 3) != 0) : (($random & 3) == 0);
      wdata = $random;
      @(negedge clk);
    end
    for (k = 0; k < 4; k = k + 1) begin
      checks = checks + 1;
      if (bad[k] !== (k != 0)) begin
        errors = errors + 1;
        $display("ERROR FIFO %0d: bad=%b, %s", k, bad[k], (k == 0) ? "this design was correct" : "bug not caught");
      end
    end`)},
why: 'आपका checker design के full signal पर भरोसा क्यों नहीं करता?', refs: [NPTEL + '. Testbench वाले lectures.', CUM]};

CH[26] = {title: 'Corner cases की सूची', goal: 'Bugs बीच में नहीं, किनारों पर रहते हैं। आज किनारों की सूची बनाना और वहाँ जानबूझकर पहुँचना सीखेंगे।',
steps: [
 {name: 'सूची', h: 'Corner case ढूँढने के पाँच सवाल', html: '<ol><li><b>सीमा:</b> सबसे छोटा, सबसे बड़ा, और उससे एक आगे?</li><li><b>एक साथ:</b> दो घटनाएँ एक ही clock में?</li><li><b>लगातार:</b> बिना रुके, back-to-back?</li><li><b>घूमना:</b> counter या pointer शून्य पर लौटे?</li><li><b>बीच में:</b> काम के दौरान reset, या enable हटे?</li></ol><p>यही पाँच सवाल interview में "इस block को verify कैसे करोगे" का पहला आधा जवाब हैं।</p>'},
 {name: 'संभावना', h: 'Random वहाँ कब पहुँचेगा', html: '<p>Depth 8 FIFO में write और read दोनों 50% हों तो full कभी-कभार ही आएगा, और full पर दोनों साथ उससे भी कम। Depth 1024 हो तो शायद कभी नहीं।</p><p>तीन उपाय: probability बदलें (पहले ज़्यादा writes, फिर ज़्यादा reads), design को छोटा करके चलाएँ, या directed test लिखें। और <b>functional coverage</b> से नापें कि पहुँचे या नहीं।</p>'},
 {name: 'Test plan', h: 'सूची को table बनाएँ', html: '<table class="stack"><thead><tr><th>Feature</th><th>Corner case</th><th>कैसे पहुँचें</th><th>कैसे जाँचें</th></tr></thead><tbody><tr><td>Full</td><td>8वीं और 9वीं write</td><td>9 writes, read नहीं</td><td>full, data न बदले</td></tr><tr><td>Empty</td><td>खाली पर read</td><td>Reset के बाद read</td><td>rptr न बढ़े</td></tr><tr><td>साथ-साथ</td><td>Full पर दोनों</td><td>भरकर दोनों चालू</td><td>7 entries बचें</td></tr><tr><td>Wrap</td><td>दो बार घूमना</td><td>17 से ज़्यादा writes</td><td>क्रम सही</td></tr></tbody></table><p>शनिवार को यही table अपने FIFO repo के README में डालें।</p>'}],
lab: {h: 'अभ्यास: coverage bins', text: 'Cross coverage में हर जोड़ी एक bin है।', gen() { const a = rnd(3, 6), b = rnd(2, 4), x = rnd(0, 4), h = rnd(4, a * b - x); return Math.random() < .5 ? {q: `FIFO की ${a} हालतें × ${b} operations, जिनमें ${x} जोड़ियाँ असंभव हैं। कितने bins भरने हैं?`, a: a * b - x, why: `${a} × ${b} − ${x}`} : {q: `कुल ${a * b - x} bins में से ${h} भरे। Coverage कितने %? (पूर्ण संख्या)`, a: Math.round(100 * h / (a * b - x)), tol: 1, why: `${h} / ${a * b - x} × 100`}; }},
quiz: [
 ['Depth 1024 FIFO का full test जल्दी कैसे करें?', ['छोड़ दें', 'Depth 8 के साथ भी वही code चलाएँ', 'Clock तेज़ करें', 'Reset हटाएँ'], 1, 'Parameterized design में छोटा आकार corner जल्दी दिखाता है।'],
 ['100% code coverage पर corner case बचा रह सकता है?', ['नहीं', 'हाँ, lines चलीं पर वह स्थिति साथ-साथ नहीं आई', 'सिर्फ latch में', 'सिर्फ FPGA में'], 1, 'Code coverage यह नहीं जानता कि कौन सी स्थिति ज़रूरी है।'],
 ['"एक साथ" वाला corner किसका उदाहरण है?', ['लंबा reset', 'Full FIFO पर read और write एक ही clock में', 'धीमी clock', 'बड़ा data'], 1, 'दोनों शर्तों का मिलना ही bug दिखाता है।'],
 ['Coverage में एक bin खाली है। पहला सवाल?', ['Bin हटा दें?', 'क्या वह स्थिति संभव है, और है तो stimulus वहाँ क्यों नहीं पहुँचा?', 'और seeds?', 'Design बदलें?'], 1, 'असंभव हो तभी कारण लिखकर हटाएँ।']],
task: {text: 'इस बार आप <b>stimulus</b> लिखेंगे। <code>stim</code> को 100 clocks के अंदर FIFO को सभी 8 corner cases में ले जाना है। जो छूटेगा, testbench उसका नाम बताएगा।', design: `module stim (
  input  wire clk, rst_n, full, empty,
  output reg  wr_en, rd_en
);
  // hint: keep a counter and decide what to do in each phase
endmodule`, tb: `\`timescale 1ns/1ps
module fifo_dut (
  input  wire       clk, rst_n, wr_en, rd_en,
  output wire       full, empty
);
  reg [3:0] w, r;
  assign empty = (w == r);
  assign full  = (w[2:0] == r[2:0]) && (w[3] != r[3]);
  always @(posedge clk or negedge rst_n)
    if (!rst_n) begin w <= 0; r <= 0; end
    else begin
      if (wr_en && !full)  w <= w + 1'b1;
      if (rd_en && !empty) r <= r + 1'b1;
    end
endmodule

` + TB(`  reg clk = 0, rst_n = 0;
  wire wr_en, rd_en, full, empty;
  reg [7:0] hit = 0;
  reg was_full = 0;
  integer writes = 0;
  stim s (.clk(clk), .rst_n(rst_n), .full(full), .empty(empty), .wr_en(wr_en), .rd_en(rd_en));
  fifo_dut d (.clk(clk), .rst_n(rst_n), .wr_en(wr_en), .rd_en(rd_en), .full(full), .empty(empty));
  always #5 clk = ~clk;
  task report(input ok, input [8*32-1:0] name); begin
    checks = checks + 1;
    if (ok !== 1'b1) begin errors = errors + 1; $display("MISS %0s", name); end
  end endtask`, `  initial begin
    repeat (2) @(negedge clk);
    rst_n = 1;
    repeat (100) begin
      @(negedge clk);
      if (full) begin hit[0] = 1; was_full = 1; end
      if (full  && wr_en === 1 && rd_en === 0) hit[1] = 1;
      if (empty && rd_en === 1 && wr_en === 0) hit[2] = 1;
      if (full  && wr_en === 1 && rd_en === 1) hit[3] = 1;
      if (empty && wr_en === 1 && rd_en === 1) hit[4] = 1;
      if (!full && !empty && wr_en === 1 && rd_en === 1) hit[5] = 1;
      if (wr_en === 1 && !full) begin writes = writes + 1; was_full = 0; end
      if (writes > 16) hit[6] = 1;
      if (empty && was_full) hit[7] = 1;
    end
    report(hit[0], "full reached");
    report(hit[1], "write when full");
    report(hit[2], "read when empty");
    report(hit[3], "both when full");
    report(hit[4], "both when empty");
    report(hit[5], "both in the middle");
    report(hit[6], "pointer wraps twice");
    report(hit[7], "drain from full to empty");`)},
why: 'Depth 1024 के FIFO में random tests full तक क्यों नहीं पहुँचते, और आप क्या करेंगे?', refs: [NPTEL + '. Testbench वाले lectures.']};
}
