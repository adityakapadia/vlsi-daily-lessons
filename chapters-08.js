// May: exam weeks, then the UVM agent, sequences and scoreboard (Days 92 to 103). Tasks are in tasks-08.js.
{
const pre = s => `<pre>${esc(s)}</pre>`;
const LRM = (n, en, hi) => tx(`<a href="https://ieeexplore.ieee.org/document/10458102">IEEE 1800-2023</a>, free through IEEE GET: clause ${n}, ${en}.`, `<a href="https://ieeexplore.ieee.org/document/10458102">IEEE 1800-2023</a>, IEEE GET से मुफ़्त: clause ${n}, ${hi}.`);
const UG = (en, hi) => tx(`<a href="https://accellera.org/images/downloads/standards/uvm/uvm_users_guide_1.2.pdf">UVM 1.2 User's Guide</a>, free from Accellera: ${en}.`, `<a href="https://accellera.org/images/downloads/standards/uvm/uvm_users_guide_1.2.pdf">UVM 1.2 User's Guide</a>, Accellera से मुफ़्त: ${hi}.`);
const CR = (c, en, hi) => tx(`<a href="https://verificationacademy.com/verification-methodology-reference/uvm/docs_1.2/html/">UVM 1.2 class reference</a>: ${c}, ${en}.`, `<a href="https://verificationacademy.com/verification-methodology-reference/uvm/docs_1.2/html/">UVM 1.2 class reference</a>: ${c}, ${hi}.`);
const SAL = tx('Book: Ray Salemi, <i>The UVM Primer</i>.', 'पुस्तक: Ray Salemi, <i>The UVM Primer</i>.');
const BACK = (d, en, hi) => tx(`Lessons to read again: ${d}, ${en}.`, `दोबारा पढ़ने के पाठ: ${d}, ${hi}.`);
const step = (name, h, html, more) => ({name, h, html, ...more});
const SAY = tx('<p>Say the answer <b>aloud</b> before you look.</p>', '<p>देखने से पहले जवाब <b>बोलकर</b> दें।</p>');
const cards = (c, h = tx('Questions that are often asked', 'अक्सर पूछे जाने वाले सवाल')) => step(tx('Cards', 'Cards'), h, SAY, {w: 'cards', arg: {cards: c}});
const frames = (name, h, html, f) => step(name, h, html, {w: 'frames', arg: {frames: f.map(([n, c]) => [`<p class="big">${n}</p>`, c])}});
const day = (n, c) => { CH[n] = {...c, task: c.task && {...TASK8[n], text: c.task}}; };
const W1 = (rows, n) => `<div class="scroll">${wave(rows, n)}</div>`;

/* ===== Exam weeks: 20 minutes a day ===== */
day(92, {title: tx('Exam week 1: SystemVerilog', 'परीक्षा हफ्ता 1: SystemVerilog'), goal: tx('The exams come first. Twenty minutes a day keep SystemVerilog alive, nothing more.', 'परीक्षा पहले। रोज़ बीस मिनट से SystemVerilog याद रहेगा, इससे ज़्यादा नहीं।'),
steps: [
 step(tx('Plan', 'योजना'), tx('One small thing for each day', 'हर दिन एक छोटी चीज़'), tx('<table><tr><th>Day</th><th>20 minutes</th></tr><tr><td>Mon</td><td>The cards below, aloud</td></tr><tr><td>Tue</td><td>Practice below: 5 in a row</td></tr><tr><td>Wed</td><td>Write a class with rand and one constraint on paper</td></tr><tr><td>Thu</td><td>Write one assertion: req is followed by gnt within 3 clocks</td></tr><tr><td>Fri</td><td>Practice again: 5 in a row</td></tr></table><p>Finish this page on any day of the week. If an exam is the next morning, skip that day. Nothing is lost.</p>', '<table><tr><th>दिन</th><th>20 मिनट</th></tr><tr><td>सोम</td><td>नीचे के cards, बोलकर</td></tr><tr><td>मंगल</td><td>नीचे का अभ्यास: लगातार 5</td></tr><tr><td>बुध</td><td>कागज़ पर rand और एक constraint वाली class लिखें</td></tr><tr><td>गुरु</td><td>एक assertion लिखें: req के बाद 3 clocks के अंदर gnt</td></tr><tr><td>शुक्र</td><td>फिर अभ्यास: लगातार 5</td></tr></table><p>यह पन्ना हफ्ते में किसी भी दिन पूरा करें। अगली सुबह परीक्षा हो तो उस दिन छोड़ दें। कोई नुकसान नहीं।</p>')),
 step(tx('Overview', 'एक नज़र'), tx('SystemVerilog on one page', 'एक पन्ने पर SystemVerilog'), tx('<table><tr><th>Topic</th><th>One sentence</th></tr><tr><td>Class</td><td>A handle is not the object. Two handles can point to the same object.</td></tr><tr><td>virtual</td><td>The class of the object decides which method runs, not the type of the handle.</td></tr><tr><td>Constraint</td><td>All constraints hold together. If that is impossible, randomize returns 0.</td></tr><tr><td>Mailbox</td><td>Passes handles between threads, and get waits.</td></tr><tr><td>Coverage</td><td>Says what was tested, not whether it was right.</td></tr><tr><td>Assertion</td><td>Samples just before the clock edge. |=&gt; means one clock later.</td></tr></table>', '<table><tr><th>विषय</th><th>एक वाक्य</th></tr><tr><td>Class</td><td>Handle ही object नहीं है। दो handles एक ही object को दिखा सकते हैं।</td></tr><tr><td>virtual</td><td>कौन सा method चलेगा यह object की class तय करती है, handle का type नहीं।</td></tr><tr><td>Constraint</td><td>सारे constraints एक साथ लागू हैं। असंभव हो तो randomize 0 लौटाता है।</td></tr><tr><td>Mailbox</td><td>Threads के बीच handles पहुँचाता है, और get रुकता है।</td></tr><tr><td>Coverage</td><td>बताती है कि क्या test हुआ, यह नहीं कि सही था या नहीं।</td></tr><tr><td>Assertion</td><td>Clock edge से ठीक पहले sample करता है। |=&gt; यानी एक clock बाद।</td></tr></table>')),
 cards([
  [tx('logic and bit: what is the difference?', 'logic और bit में फर्क?'), tx('logic has four states, 0, 1, x and z. bit has two, 0 and 1. A bit hides an x from the design.', 'logic में चार states हैं, 0, 1, x, z. bit में दो, 0 और 1. bit design के x को छिपा देता है।')],
  [tx('What does fork join_none do?', 'fork join_none क्या करता है?'), tx('The parent goes on at once. The threads start when the parent waits for the first time.', 'Parent तुरंत आगे बढ़ता है। Threads तब शुरू होते हैं जब parent पहली बार रुकता है।')],
  [tx('Shallow and deep copy?', 'Shallow और deep copy?'), tx('Shallow copies the handles inside, so both objects share the inner object. Deep makes a new inner object too.', 'Shallow अंदर के handles copy करता है, इसलिए अंदर का object साझा रहता है। Deep अंदर का नया object भी बनाता है।')],
  [tx('dist: := against :/ ?', 'dist: := और :/ ?'), tx(':= gives the weight to every value of a range. :/ shares it among the values.', ':= range की हर value को पूरा weight देता है। :/ उसे values में बाँटता है।')],
  [tx('What is a clocking block good for?', 'Clocking block किस काम का है?'), tx('It says when signals are sampled and driven relative to the clock, so testbench and design do not race.', 'यह तय करता है कि clock के हिसाब से signals कब sample और drive हों, ताकि testbench और design में race न हो।')],
  [tx('100 percent functional coverage. Done?', 'Functional coverage 100 प्रतिशत। काम पूरा?'), tx('No. Something may be missing from the coverage model, and coverage does not check results. Look at code coverage and open bugs as well.', 'नहीं। Coverage model में कुछ छूटा हो सकता है, और coverage परिणाम नहीं जाँचती। Code coverage और खुले bugs भी देखें।')]])],
lab: {h: tx('Practice: SystemVerilog mix', 'अभ्यास: SystemVerilog के मिले-जुले सवाल'), text: tx('Questions from Days 27 to 56.', 'Day 27 से 56 के सवाल।'), gen() { const d = rnd(27, 56), c = CH[d].lab.gen(); return {...c, q: `Day ${d}\n${c.q}`}; }},
quiz: [
 [tx('a = new; b = a; b.x = 5; What is a.x?', 'a = new; b = a; b.x = 5; a.x क्या है?'), ['0', '5', 'x', tx('An error', 'Error')], 1, tx('There is one object with two handles.', 'एक ही object के दो handles हैं।')],
 [tx('randomize() returns 0. What do you do?', 'randomize() 0 लौटाता है। क्या करेंगे?'), tx(['Ignore it', 'Report an error and look for constraints that contradict each other', 'Increase the timeout', 'Use $random'], ['छोड़ देंगे', 'Error देंगे और आपस में टकराते constraints ढूँढेंगे', 'Timeout बढ़ाएँगे', '$random लेंगे']), 1, tx('The object keeps its old values, so the test repeats itself unnoticed.', 'Object में पुरानी values रहती हैं, इसलिए test चुपचाप वही दोहराता है।')],
 [tx('Which one is checked one clock after req?', 'req के एक clock बाद कौन जाँचा जाता है?'), ['req |-> gnt', 'req |=> gnt', 'req && gnt', 'req ##0 gnt'], 1, tx('|=> is the same as |-> ##1.', '|=> और |-> ##1 एक ही हैं।')],
 [tx('What does a bin with 0 hits tell you?', '0 hits वाला bin क्या बताता है?'), tx(['There is a design bug', 'This case was never tested', 'The test failed', 'The bin is illegal'], ['Design में bug है', 'यह case कभी test नहीं हुआ', 'Test fail हुआ', 'Bin illegal है']), 1, tx('Write a test for it, or explain why the case cannot happen.', 'उसके लिए test लिखें, या समझाएँ कि यह case क्यों नहीं हो सकता।')]],
why: tx('Without looking: which three SystemVerilog topics would you not like to be asked tomorrow? Write one sentence on each.', 'बिना देखे: कल इंटरव्यू में कौन से तीन SystemVerilog विषय आप नहीं चाहेंगे? हर एक पर एक वाक्य लिखें।'),
refs: [BACK('Days 27 to 56', 'only the topics where you hesitated', 'सिर्फ वे विषय जहाँ आप अटके'), LRM('8, 18, 19 and 16', 'classes, randomization, coverage and assertions', 'classes, randomization, coverage और assertions')]});

day(93, {title: tx('Exam week 2: UVM and CMOS', 'परीक्षा हफ्ता 2: UVM और CMOS'), goal: tx('Another light week. After it, the real UVM agent begins, so keep the April picture fresh.', 'एक और हल्का हफ्ता। इसके बाद असली UVM agent शुरू होगा, इसलिए अप्रैल का चित्र ताज़ा रखें।'),
steps: [
 step(tx('Plan', 'योजना'), tx('One small thing for each day', 'हर दिन एक छोटी चीज़'), tx('<table><tr><th>Day</th><th>20 minutes</th></tr><tr><td>Mon</td><td>The cards below, aloud</td></tr><tr><td>Tue</td><td>Draw the UVM tree from memory, with ports</td></tr><tr><td>Wed</td><td>Practice below: 5 in a row</td></tr><tr><td>Thu</td><td>One setup and one power calculation on paper</td></tr><tr><td>Fri</td><td>Practice again: 5 in a row</td></tr></table>', '<table><tr><th>दिन</th><th>20 मिनट</th></tr><tr><td>सोम</td><td>नीचे के cards, बोलकर</td></tr><tr><td>मंगल</td><td>UVM tree याद से बनाएँ, ports के साथ</td></tr><tr><td>बुध</td><td>नीचे का अभ्यास: लगातार 5</td></tr><tr><td>गुरु</td><td>कागज़ पर एक setup और एक power की गणना</td></tr><tr><td>शुक्र</td><td>फिर अभ्यास: लगातार 5</td></tr></table>')),
 step(tx('Tree', 'Tree'), tx('Who talks to whom?', 'कौन किससे बात करता है?'), tx('<p>Before you click a box, say what it does and which port it has. Next week you build the middle part: agt with drv, sqr and mon.</p>', '<p>डिब्बे पर click करने से पहले बताएँ कि वह क्या करता है और उसमें कौन सा port है। अगले हफ्ते आप बीच का हिस्सा बनाएँगे: agt के अंदर drv, sqr और mon.</p>'), {w: 'tree', arg: {nodes: [
  ['uvm_test_top', 'uvm_test', tx('Chooses sequences and settings. No port.', 'Sequences और settings चुनता है। कोई port नहीं।')],
  ['uvm_test_top.env', 'uvm_env', tx('Creates agent and scoreboard, and connects them.', 'Agent और scoreboard बनाता है और जोड़ता है।')],
  ['uvm_test_top.env.agt', 'uvm_agent', tx('Everything for one interface. Often passes the analysis port of its monitor to the outside.', 'एक interface का सब कुछ। अक्सर अपने monitor का analysis port बाहर देता है।')],
  ['uvm_test_top.env.agt.sqr', 'uvm_sequencer', tx('seq_item_export: hands out items.', 'seq_item_export: items देता है।')],
  ['uvm_test_top.env.agt.drv', 'uvm_driver', tx('seq_item_port: asks for items, then moves the pins.', 'seq_item_port: items माँगता है, फिर pins चलाता है।')],
  ['uvm_test_top.env.agt.mon', 'uvm_monitor', tx('analysis port: tells everybody what was seen on the pins.', 'analysis port: pins पर जो दिखा वह सबको बताता है।')],
  ['uvm_test_top.env.sb', 'uvm_scoreboard', tx('analysis imp: gets the items and compares.', 'analysis imp: items पाता है और तुलना करता है।')]]}}),
 cards([
  [tx('Object or component: a sequence?', 'Object या component: sequence?'), tx('Object. It is created during the run, does its work and disappears. It has no phases.', 'Object. वह run के बीच बनता है, काम करता है और चला जाता है। उसमें phases नहीं हैं।')],
  [tx('Why does build run top down?', 'build ऊपर से नीचे क्यों चलता है?'), tx('The parent must exist and set the options before it creates its children.', 'Parent पहले बने और options लगाए, तभी वह children बना सकता है।')],
  [tx('What is an analysis port without a listener?', 'बिना सुनने वाले analysis port का क्या होता है?'), tx('Legal. write does nothing then. So a forgotten connect gives no error.', 'वैध है। तब write कुछ नहीं करता। इसलिए भूला हुआ connect कोई error नहीं देता।')],
  [tx('What raises dynamic power most?', 'Dynamic power सबसे ज़्यादा किससे बढ़ती है?'), tx('The voltage, because it counts squared: P = alpha C V² f.', 'Voltage से, क्योंकि उसका वर्ग लगता है: P = alpha C V² f.')],
  [tx('Why is the PMOS wider than the NMOS?', 'PMOS NMOS से चौड़ा क्यों?'), tx('Holes are slower than electrons, so the PMOS needs more width for the same current.', 'Holes electrons से धीमे हैं, इसलिए बराबर current के लिए PMOS को ज़्यादा चौड़ाई चाहिए।')],
  [tx('A setup violation is found after tape-out. What helps?', 'Tape-out के बाद setup violation मिली। क्या मदद करेगा?'), tx('A slower clock, or a higher voltage within the limits. A hold violation would remain at any frequency.', 'धीमी clock, या सीमा के अंदर ज़्यादा voltage. Hold violation हर frequency पर रहती।')]])],
lab: {h: tx('Practice: UVM and interview mix', 'अभ्यास: UVM और interview के मिले-जुले सवाल'), text: tx('Questions from Days 67 to 89.', 'Day 67 से 89 के सवाल।'), gen() { const d = rnd(67, 89), c = CH[d].lab.gen(); return {...c, q: `Day ${d}\n${c.q}`}; }},
quiz: [
 [tx('Where are driver and sequencer connected?', 'Driver और sequencer कहाँ जोड़े जाते हैं?'), ['build_phase', 'connect_phase', 'run_phase', 'check_phase'], 1, tx('In the agent, after both exist.', 'Agent में, जब दोनों बन चुके हों।')],
 [tx('Your coverage collector counts 0 items, without any error. First suspicion?', 'Coverage collector 0 items गिनता है, कोई error नहीं। पहला शक?'), tx(['A design bug', 'The analysis port is not connected', 'Wrong clock period', 'Too many seeds'], ['Design का bug', 'Analysis port जुड़ा नहीं', 'गलत clock period', 'बहुत seeds']), 1, tx('An unconnected analysis port is legal and silent.', 'बिना जुड़ा analysis port वैध है और चुप रहता है।')],
 [tx('V falls from 1.0 to 0.8 V, everything else stays. Dynamic power?', 'V 1.0 से 0.8 V हुआ, बाकी वही। Dynamic power?'), ['80 %', '64 %', '50 %', '20 %'], 1, tx('0.8 squared is 0.64.', '0.8 का वर्ग 0.64.')],
 [tx('What must a test do so that time passes?', 'समय आगे बढ़े, इसके लिए test को क्या करना होगा?'), tx(['Call $finish', 'Raise an objection', 'Set the verbosity', 'Create a scoreboard'], ['$finish बुलाना', 'Objection उठाना', 'Verbosity लगाना', 'Scoreboard बनाना']), 1, tx('Without one, the run phase ends at 0 ns.', 'उसके बिना run phase 0 ns पर खत्म हो जाती है।')]],
why: tx('Draw the UVM tree of April on paper and take a photo. Write here: which connection do you find hardest to explain?', 'अप्रैल का UVM tree कागज़ पर बनाएँ और photo लें। यहाँ लिखें: कौन सा जोड़ समझाना सबसे कठिन लगता है?'),
refs: [BACK('Days 67 to 89', 'only the topics where you hesitated', 'सिर्फ वे विषय जहाँ आप अटके'), SAL]});

/* ===== Week 20: UVM agent ===== */
day(94, {title: 'Sequence item', goal: tx('One item describes one transfer. Good constraints and a correct compare save you days of debugging later.', 'एक item एक transfer बताता है। अच्छे constraints और सही compare बाद में कई दिन की debugging बचाते हैं।'),
steps: [
 step(tx('Idea', 'विचार'), tx('What belongs in an item?', 'Item में क्या होना चाहिए?'), tx('<p>An item says <b>what</b> happens, not how the pins move. Three kinds of fields:</p><table><tr><th>Kind</th><th>For the FIFO</th><th>rand?</th></tr><tr><td>Request</td><td>wr, rd, data</td><td>yes</td></tr><tr><td>Timing</td><td>gap: idle clocks before the item</td><td>yes</td></tr><tr><td>Result</td><td>dout, filled in by the monitor</td><td>no</td></tr></table><p>No clock, no reset, no # delay. If you change the bus, only the driver and the monitor should change.</p>', '<p>Item बताता है कि <b>क्या</b> होगा, यह नहीं कि pins कैसे चलेंगे। तीन तरह के fields:</p><table><tr><th>प्रकार</th><th>FIFO के लिए</th><th>rand?</th></tr><tr><td>माँग</td><td>wr, rd, data</td><td>हाँ</td></tr><tr><td>समय</td><td>gap: item से पहले खाली clocks</td><td>हाँ</td></tr><tr><td>परिणाम</td><td>dout, monitor भरता है</td><td>नहीं</td></tr></table><p>Clock, reset या # delay नहीं। Bus बदले तो सिर्फ driver और monitor बदलने चाहिए।</p>')),
 step('Constraints', tx('Legal, then interesting', 'पहले वैध, फिर दिलचस्प'), pre(`class fifo_item extends uvm_sequence_item;
  \`uvm_object_utils(fifo_item)
  rand bit       wr, rd;
  rand bit [7:0] data;
  rand int       gap;
  int            wr_pct = 50;

  constraint c_use  { wr || rd; }              // legal
  constraint c_gap  { gap inside {[0:3]}; }    // legal
  constraint c_rate { wr dist {1 := wr_pct, 0 := 100 - wr_pct}; }  // interesting
  ...`) + tx('<p>Give every constraint its own name and its own job. A test can then switch one off with <code>it.c_rate.constraint_mode(0)</code> and keep the rest.</p><p>wr_pct is not rand. The sequence sets it before randomize, and the same class fills the FIFO (80) or drains it (20).</p>', '<p>हर constraint को अपना नाम और एक काम दें। तब test <code>it.c_rate.constraint_mode(0)</code> से एक को बंद कर सकता है और बाकी रहते हैं।</p><p>wr_pct rand नहीं है। Sequence उसे randomize से पहले लगाता है, और वही class FIFO को भरती (80) या खाली करती (20) है।</p>'), {w: 'dist'}),
 cards([
  [tx('Why extend uvm_sequence_item and not uvm_object?', 'uvm_object की जगह uvm_sequence_item क्यों?'), tx('It adds what the sequencer needs: which sequence sent the item, and the transaction id. Driver and sequencer accept only this type.', 'इसमें वह जुड़ता है जो sequencer को चाहिए: item किस sequence ने भेजा, और transaction id. Driver और sequencer सिर्फ यही type लेते हैं।')],
  [tx('do_compare or field macros?', 'do_compare या field macros?'), tx('The macros are short but slow, and always compare every field. do_compare states your rule, such as "data counts only for writes".', 'Macros छोटे पर धीमे हैं, और हर field मिलाते हैं। do_compare में आपका नियम रहता है, जैसे "data सिर्फ write में मायने रखता है"।')],
  [tx('Why $cast in do_compare?', 'do_compare में $cast क्यों?'), tx('rhs arrives as uvm_object. To see your fields you need a handle of your class. A failed cast means the types differ: return 0.', 'rhs uvm_object बनकर आता है। अपने fields देखने के लिए अपनी class का handle चाहिए। Cast fail हो तो type अलग है: 0 लौटाएँ।')],
  [tx('Why should gap often be 0?', 'gap अक्सर 0 क्यों होना चाहिए?'), tx('Back-to-back transfers find most of the bugs around full and empty. Random idle clocks everywhere give the design time to recover.', 'लगातार transfers full और empty के ज़्यादातर bugs पकड़ते हैं। हर जगह खाली clocks design को सँभलने का समय देते हैं।')],
  [tx('What is convert2string for?', 'convert2string किसलिए?'), tx('One line for one item. Log messages stay readable, and you can search them with grep.', 'एक item की एक line. Log पढ़ने लायक रहता है और grep से खोज सकते हैं।')]])],
lab: {h: tx('Practice: what will the generator make?', 'अभ्यास: generator क्या बनाएगा?'), text: tx('Expected values, rounded to one decimal place.', 'औसत values, दशमलव के एक अंक तक।'), gen() { const n = 100 * rnd(2, 9), p = 10 * rnd(2, 8), g = rnd(2, 6), t = rnd(0, 1); return t ? {q: tx(`${n} items, each takes 1 clock.\ngap inside {[0:${g}]}, all values equally likely.\nAverage number of clocks for everything?`, `${n} items, हर एक 1 clock लेता है।\ngap inside {[0:${g}]}, सारी values बराबर संभव।\nकुल औसतन कितने clocks?`), a: n * (1 + g / 2), tol: 0.1, why: tx(`The average gap is ${g} / 2 = ${g / 2}. ${n} × (1 + ${g / 2}) = ${n * (1 + g / 2)}.`, `औसत gap ${g} / 2 = ${g / 2}. ${n} × (1 + ${g / 2}) = ${n * (1 + g / 2)}.`)} : {q: tx(`${n} items, wr dist {1 := ${p}, 0 := ${100 - p}}.\nHow many writes do you expect?`, `${n} items, wr dist {1 := ${p}, 0 := ${100 - p}}.\nकितने writes की उम्मीद है?`), a: n * p / 100, tol: 0.1, why: tx(`${p} of 100 parts are writes: ${n} × ${p} / 100 = ${n * p / 100}. A real run differs a little.`, `100 में से ${p} हिस्से write हैं: ${n} × ${p} / 100 = ${n * p / 100}. असली run में थोड़ा फर्क होगा।`)}; }},
quiz: [
 [tx('Which field does not belong in a sequence item?', 'Sequence item में कौन सा field नहीं होना चाहिए?'), ['data', 'gap', 'clk', 'addr'], 2, tx('Pins belong to the driver and the monitor.', 'Pins driver और monitor का काम हैं।')],
 [tx('Why is dout not rand?', 'dout rand क्यों नहीं है?'), tx(['It is too wide', 'The design decides it, the testbench only reads it', 'rand works only with bit', 'It would be too slow'], ['वह बहुत चौड़ा है', 'उसे design तय करता है, testbench सिर्फ पढ़ता है', 'rand सिर्फ bit के साथ चलता है', 'बहुत धीमा होगा']), 1, tx('A result is measured, not invented.', 'परिणाम मापा जाता है, बनाया नहीं जाता।')],
 [tx('do_compare forgets the field data. What happens?', 'do_compare में data field छूट गया। क्या होगा?'), tx(['A compile error', 'Wrong data passes the scoreboard', 'Every compare fails', 'randomize returns 0'], ['Compile error', 'गलत data scoreboard से निकल जाएगा', 'हर compare fail होगा', 'randomize 0 लौटाएगा']), 1, tx('Test your compare with two items that differ in one field each.', 'अपने compare को ऐसे दो items से जाँचें जिनमें बस एक field अलग हो।')],
 [tx('One test needs idle items. What is the cleanest way?', 'एक test को खाली items चाहिए। सबसे साफ तरीका?'), tx(['Delete c_use from the class', 'Switch c_use off with constraint_mode(0) in that sequence', 'Copy the class', 'Use $urandom instead of randomize'], ['Class से c_use हटाना', 'उस sequence में constraint_mode(0) से c_use बंद करना', 'Class की copy बनाना', 'randomize की जगह $urandom']), 1, tx('The class stays the same for all other tests.', 'बाकी सब tests के लिए class वही रहती है।')]],
task: tx('Write the constraints and the compare rule of the FIFO item. You will use this class until the end of the month.', 'FIFO item के constraints और compare का नियम लिखें। यह class महीने के अंत तक काम आएगी।'),
why: tx('Your bus gets a new signal "last" that marks the end of a burst. What changes in the item, and what in the driver?', 'आपके bus में नया signal "last" जुड़ता है जो burst का अंत बताता है। Item में क्या बदलेगा और driver में क्या?'),
refs: [UG('section on modeling data items for generation', 'data items बनाने वाला भाग'), LRM('18.5', 'constraint blocks', 'constraint blocks'), BACK('Days 37 to 41', 'randomization', 'randomization')]});

day(95, {title: 'Sequencer', goal: tx('Several sequences want the same driver. The sequencer decides who goes next.', 'कई sequences को एक ही driver चाहिए। Sequencer तय करता है कि अगला कौन।'),
steps: [
 step(tx('Idea', 'विचार'), tx('A counter with one clerk', 'एक खिड़की, एक क्लर्क'), tx('<p>The driver is the clerk. The sequences are the people in the queue. The sequencer calls the next person <b>only when the clerk is free</b>.</p>', '<p>Driver क्लर्क है। Sequences कतार के लोग हैं। Sequencer अगले को <b>तभी बुलाता है जब क्लर्क खाली हो</b>।</p>') + pre(`class agent extends uvm_agent;
  driver                drv;
  uvm_sequencer #(item) sqr;      // no own class needed

  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    drv = driver::type_id::create("drv", this);
    sqr = uvm_sequencer#(item)::type_id::create("sqr", this);
  endfunction

  function void connect_phase(uvm_phase phase);
    drv.seq_item_port.connect(sqr.seq_item_export);
  endfunction
endclass`) + tx('<p>The driver has the port, because the driver asks. This one line is the most common thing to forget in a new agent.</p>', '<p>Port driver में है, क्योंकि माँगता driver है। नए agent में सबसे ज़्यादा यही एक line भूलती है।</p>')),
 step('Arbitration', tx('Who goes next?', 'अगला कौन?'), tx('<p>Three sequences wait: A and B with priority 100, C with 500. Press get_next_item as the driver would.</p>', '<p>तीन sequences रुके हैं: A और B की priority 100, C की 500. Driver की तरह get_next_item दबाएँ।</p>'), {w: 'sqarb'}),
 cards([
  [tx('How do you give a sequence a priority?', 'Sequence को priority कैसे दें?'), tx('With the third argument of start: seq.start(sqr, null, 500). The default is 100.', 'start के तीसरे argument से: seq.start(sqr, null, 500). Default 100 है।')],
  [tx('You set a priority but nothing changes. Why?', 'Priority दी पर कुछ नहीं बदला। क्यों?'), tx('The default mode UVM_SEQ_ARB_FIFO ignores priorities. Call set_arbitration(UVM_SEQ_ARB_STRICT_FIFO) or another mode that uses them.', 'Default mode UVM_SEQ_ARB_FIFO priority नहीं देखता। set_arbitration(UVM_SEQ_ARB_STRICT_FIFO) या priority देखने वाला दूसरा mode लगाएँ।')],
  [tx('What do lock and grab do?', 'lock और grab क्या करते हैं?'), tx('Both reserve the sequencer for one sequence. lock waits for its turn in the queue. grab goes to the front. Both need a matching unlock or ungrab.', 'दोनों sequencer को एक sequence के लिए रोक लेते हैं। lock अपनी बारी का इंतज़ार करता है। grab सबसे आगे जाता है। दोनों के बाद unlock या ungrab ज़रूरी है।')],
  [tx('Can an urgent sequence stop an item that is already in the driver?', 'क्या urgent sequence driver में चल रहे item को रोक सकता है?'), tx('No. Arbitration happens between items. A bus transfer is never cut in the middle by the sequencer.', 'नहीं। Arbitration items के बीच होती है। Sequencer bus transfer को बीच से नहीं काटता।')],
  [tx('Is a sequencer a component?', 'क्या sequencer component है?'), tx('Yes. It has a place in the tree and lives for the whole run. The sequences come and go.', 'हाँ। Tree में उसकी जगह है और वह पूरे run में रहता है। Sequences आते-जाते हैं।')]])],
lab: {h: tx('Practice: who goes next?', 'अभ्यास: अगला कौन?'), text: tx('The requests wait in the order shown, the oldest first. Answer with one letter.', 'माँगें दिखाए क्रम में रुकी हैं, सबसे पुरानी पहले। एक अक्षर में जवाब दें।'), gen() { const m = pick(['UVM_SEQ_ARB_FIFO', 'UVM_SEQ_ARB_STRICT_FIFO', 'UVM_SEQ_ARB_STRICT_FIFO']), o = pick(['ABCD', 'CADB', 'DBAC', 'BDCA']).split(''), p = o.map(() => 100 * rnd(1, 4)); const mx = Math.max(...p), a = m === 'UVM_SEQ_ARB_FIFO' ? o[0] : o[p.indexOf(mx)]; return {q: `${m}\n${o.map((x, i) => `${x}: priority ${p[i]}`).join('\n')}`, s: [a], why: m === 'UVM_SEQ_ARB_FIFO' ? tx(`FIFO looks only at the order. ${a} has waited longest.`, `FIFO सिर्फ क्रम देखता है। ${a} सबसे देर से रुका है।`) : tx(`The highest priority is ${mx}. The oldest request with it is ${a}.`, `सबसे ऊँची priority ${mx} है। उसमें सबसे पुरानी माँग ${a} की है।`)}; }},
quiz: [
 [tx('Which line is right?', 'कौन सी line सही है?'), ['sqr.seq_item_export.connect(drv.seq_item_port)', 'drv.seq_item_port.connect(sqr.seq_item_export)', 'drv.connect(sqr)', 'sqr.ap.connect(drv.imp)'], 1, tx('The caller has the port and calls connect.', 'बुलाने वाले में port है और वही connect बुलाता है।')],
 [tx('What does the third argument of start mean?', 'start का तीसरा argument क्या है?'), tx(['Number of items', 'Priority', 'Seed', 'Timeout'], ['Items की संख्या', 'Priority', 'Seed', 'Timeout']), 1, tx('The second one is the parent sequence.', 'दूसरा parent sequence है।')],
 [tx('Default arbitration?', 'Default arbitration?'), ['UVM_SEQ_ARB_RANDOM', 'UVM_SEQ_ARB_FIFO', 'UVM_SEQ_ARB_STRICT_FIFO', 'UVM_SEQ_ARB_USER'], 1, tx('First come, first served, without priorities.', 'पहले आओ, पहले पाओ, priority के बिना।')],
 [tx('A sequence calls lock and never unlock. What do you see?', 'Sequence lock बुलाता है पर unlock कभी नहीं। क्या दिखेगा?'), tx(['Nothing', 'The other sequences on this sequencer wait', 'A compile error', 'Double items'], ['कुछ नहीं', 'इस sequencer के बाकी sequences रुके रहेंगे', 'Compile error', 'Items दो बार']), 1, tx('The queue stands still until the lock is released, at the latest when that sequence ends.', 'जब तक lock न छूटे कतार रुकी रहती है, अधिक से अधिक उस sequence के अंत तक।')]],
task: tx('Complete the agent: sequencer, connection, arbitration by priority. The starter stops with a null error, because the driver asks and nobody answers.', 'Agent पूरा करें: sequencer, जोड़, और priority से arbitration. Starter null error पर रुकता है, क्योंकि driver माँगता है और कोई जवाब नहीं देता।'),
why: tx('An interrupt must be served quickly while normal traffic runs. How do you model that with sequences and priorities?', 'सामान्य traffic के बीच interrupt को जल्दी सेवा देनी है। Sequences और priorities से इसे कैसे बनाएँगे?'),
refs: [CR('uvm_sequencer_base', 'set_arbitration, lock and grab', 'set_arbitration, lock और grab'), UG('section on enabling scenario creation', 'scenario बनाने वाला भाग'), BACK('Day 73', 'TLM ports', 'TLM ports')]});

day(96, {title: 'Driver handshake', goal: tx('The driver turns items into pin movements. Two handshakes must fit together: with the sequencer and with the design.', 'Driver items को pins की हलचल में बदलता है। दो handshakes को साथ बैठना है: sequencer के साथ और design के साथ।'),
steps: [
 frames(tx('Loop', 'Loop'), tx('Five steps, forever', 'पाँच कदम, हमेशा'), '', [
  ['get_next_item(req)', tx('Waits until a sequence has an item. The driver now owns it.', 'तब तक रुकता है जब तक किसी sequence के पास item हो। अब item driver का है।')],
  ['repeat (req.gap) @(posedge clk)', tx('Idle clocks, with valid = 0.', 'खाली clocks, valid = 0 के साथ।')],
  ['valid &lt;= 1; data &lt;= req.data', tx('Show the item. Nonblocking, so the design samples the old values at this edge.', 'Item दिखाएँ। Nonblocking, ताकि design इस edge पर पुरानी values ले।')],
  ['do @(posedge clk); while (!ready)', tx('Hold valid and data until a clock edge sees ready = 1. This is the rule of the protocol: valid never goes back without a transfer.', 'valid और data तब तक रोकें जब तक clock edge पर ready = 1 न हो। यह protocol का नियम है: transfer के बिना valid वापस नहीं जाता।')],
  ['valid &lt;= 0; item_done()', tx('The sequence may continue. If the next item comes at once, valid &lt;= 1 overwrites the 0 in the same time step, and no clock is lost.', 'अब sequence आगे बढ़ सकता है। अगला item तुरंत आए तो उसी समय valid &lt;= 1 इस 0 को बदल देता है, और कोई clock नहीं खोता।')]]),
 step(tx('Waveform', 'Waveform'), tx('Two items, one of them waits', 'दो items, एक को रुकना पड़ता है'), W1([['clk', 'clk'], ['valid', 'bit', [0, 1, 1, 1, 1, 0, 0]], ['data', 'bus', [null, 'A', 'A', 'A', 'B', null, null]], ['ready', 'bit', [1, 0, 0, 1, 1, 1, 1]]], 7) + tx('<p>Each column is one clock period, and the transfer counts at the edge that ends it. A is taken at the end of the 4th period, B at the end of the 5th. In periods 2 and 3 ready is 0, so valid and A must stand still.</p><p>B follows without a gap. If your driver always sets valid to 0 for one clock, this case is never tested. Many bugs sit exactly there.</p>', '<p>हर column एक clock period है, और transfer उस edge पर गिना जाता है जहाँ वह खत्म होता है। A चौथे period के अंत में लिया गया, B पाँचवें के अंत में। दूसरे और तीसरे period में ready 0 है, इसलिए valid और A स्थिर रहने चाहिए।</p><p>B बिना gap आता है। अगर आपका driver हर बार एक clock के लिए valid 0 कर दे, तो यह case कभी test नहीं होगा। बहुत से bugs ठीक यहीं होते हैं।</p>')),
 cards([
  [tx('get_next_item or get: which one, when?', 'get_next_item या get: कब कौन सा?'), tx('get_next_item with item_done: the sequence waits until the item is finished. get: the item counts as done at once, which suits pipelined buses. Never call item_done after get.', 'get_next_item और item_done: item पूरा होने तक sequence रुकता है। get: item तुरंत पूरा माना जाता है, जो pipelined bus के लिए ठीक है। get के बाद item_done कभी नहीं।')],
  [tx('What happens without item_done?', 'item_done के बिना क्या होगा?'), tx('The sequence hangs in finish_item. The next get_next_item reports an error.', 'Sequence finish_item में अटक जाता है। अगला get_next_item error देता है।')],
  [tx('What does try_next_item do?', 'try_next_item क्या करता है?'), tx('It returns null if no item is ready. Use it if the driver must send idle patterns in the meantime.', 'Item तैयार न हो तो null लौटाता है। जब driver को बीच में idle pattern भेजना हो तब लें।')],
  [tx('Why nonblocking in the driver?', 'Driver में nonblocking क्यों?'), tx('Design and driver wait for the same edge. With a blocking assignment the design could see the new value one clock too early.', 'Design और driver एक ही edge का इंतज़ार करते हैं। Blocking में design नई value एक clock पहले देख सकता है।')],
  [tx('How does a read result get back to the sequence?', 'Read का परिणाम sequence तक कैसे लौटता है?'), tx('The driver writes it into req before item_done, or sends a response with item_done(rsp) and the sequence calls get_response.', 'Driver उसे item_done से पहले req में लिखता है, या item_done(rsp) से response भेजता है और sequence get_response बुलाता है।')]])],
lab: {h: tx('Practice: when is it taken?', 'अभ्यास: कब लिया जाएगा?'), text: tx('The driver gets the item right at the end of clock 0. valid is seen first at clock 1 plus gap.', 'Driver को item clock 0 के ठीक अंत में मिलता है। valid पहली बार clock 1 + gap पर दिखता है।'), gen() { const g = rnd(0, 3), n = 9, r = Array.from({length: n}, () => +(rnd(0, 2) === 0)); r[n - 1] = 1; let k = 1 + g; while (!r[k - 1]) k++; return {q: `gap = ${g}\nclock: ${r.map((_, i) => i + 1).join(' ')}\nready: ${r.join(' ')}\n` + tx('At which clock is the item taken?', 'Item किस clock पर लिया जाएगा?'), a: k, why: tx(`valid is 1 from clock ${1 + g} on. The first clock from there with ready = 1 is ${k}.`, `valid clock ${1 + g} से 1 है। वहाँ से ready = 1 वाला पहला clock ${k} है।`)}; }},
quiz: [
 [tx('valid = 1, ready = 0. What may the driver change?', 'valid = 1, ready = 0. Driver क्या बदल सकता है?'), tx(['data', 'valid', 'Nothing', 'Both'], ['data', 'valid', 'कुछ नहीं', 'दोनों']), 2, tx('It holds everything until the transfer.', 'Transfer तक सब कुछ रोके रखता है।')],
 [tx('Where does the sequence wait while the driver works on the item?', 'Driver के काम करते समय sequence कहाँ रुकता है?'), ['start_item', 'finish_item', 'randomize', 'get_response'], 1, tx('item_done releases it.', 'item_done उसे छोड़ता है।')],
 [tx('Driver waits with: wait (ready); and no clock edge. What is wrong?', 'Driver wait (ready); से रुकता है, clock edge के बिना। क्या गलत है?'), tx(['Nothing', 'ready can fall again before the edge, then the item is lost', 'It is slower', 'It does not compile'], ['कुछ नहीं', 'ready edge से पहले फिर गिर सकता है, तब item खो जाता है', 'धीमा है', 'Compile नहीं होगा']), 1, tx('In a synchronous protocol only the clock edge counts.', 'Synchronous protocol में सिर्फ clock edge मायने रखता है।')],
 [tx('Two drivers in one simulation drive the same virtual interface. Result?', 'एक ही simulation में दो drivers एक virtual interface चलाते हैं। परिणाम?'), tx(['Fine', 'They overwrite each other, the bus shows a mix', 'UVM reports it', 'The second one waits'], ['ठीक है', 'वे एक-दूसरे को बदलते हैं, bus पर मिलावट दिखेगी', 'UVM बता देगा', 'दूसरा रुकता है']), 1, tx('Often caused by a wrong path with a * in config_db.', 'अक्सर config_db में * वाले गलत path से होता है।')]],
task: tx('Write the run_phase of a valid/ready driver. The testbench checks count, order, stable signals and the exact number of idle clocks.', 'valid/ready driver की run_phase लिखें। Testbench संख्या, क्रम, स्थिर signals और खाली clocks की सही गिनती जाँचता है।'),
why: tx('Explain with a waveform sketch why a driver that sets valid to 0 after each item can hide a bug in the FIFO.', 'Waveform के चित्र से समझाएँ कि हर item के बाद valid 0 करने वाला driver FIFO का bug कैसे छिपा सकता है।'),
refs: [UG('section on creating the driver', 'driver बनाने वाला भाग'), CR('uvm_sqr_if_base', 'get_next_item, try_next_item, item_done', 'get_next_item, try_next_item, item_done'), tx('Arm AMBA AXI specification, free from Arm: the valid/ready handshake rules.', 'Arm AMBA AXI specification, Arm से मुफ़्त: valid/ready handshake के नियम।')]});

day(97, {title: 'Monitor', goal: tx('The monitor is your witness. It believes only the pins, never the driver.', 'Monitor आपका गवाह है। वह सिर्फ pins पर भरोसा करता है, driver पर कभी नहीं।'),
steps: [
 step(tx('Idea', 'विचार'), tx('Watch, pack, tell', 'देखो, बाँधो, बताओ'), pre(`task run_phase(uvm_phase phase);
  forever begin
    @(posedge vif.clk);
    if (vif.valid && vif.ready) begin       // a transfer, nothing else
      item it = item::type_id::create("it");  // new for each transfer
      it.data = vif.data;
      ap.write(it);
    end
  end
endtask`) + tx('<p>Why not simply take the items from the driver? Because then you check what was <b>meant</b>, not what was <b>sent</b>. If the driver has a bug, nobody would notice. And where another block drives the bus, there is no driver at all.</p>', '<p>Items सीधे driver से क्यों नहीं? क्योंकि तब आप वह जाँचते हैं जो <b>भेजना था</b>, वह नहीं जो <b>भेजा गया</b>। Driver में bug हो तो किसी को पता नहीं चलेगा। और जहाँ दूसरा block bus चलाता है वहाँ driver है ही नहीं।</p>')),
 step(tx('Count', 'गिनती'), tx('How many transfers do you see?', 'कितने transfers दिखते हैं?'), W1([['clk', 'clk'], ['valid', 'bit', [1, 1, 1, 0, 1, 1, 0]], ['data', 'bus', ['7', '7', '9', null, '4', '4', null]], ['ready', 'bit', [0, 1, 1, 1, 0, 1, 1]]], 7) + tx('<details><summary>Answer</summary><p>Three: 7, 9 and 4. In the periods 1 and 5 valid waits. In periods 4 and 7 only ready is 1. The waits of 7 and 4 are 1 each, the wait of 9 is 0.</p></details><p>A monitor that looks only at valid reports five items. The scoreboard then complains about the design, although the monitor is wrong.</p>', '<details><summary>जवाब</summary><p>तीन: 7, 9 और 4. Period 1 और 5 में valid रुका है। Period 4 और 7 में सिर्फ ready 1 है। 7 और 4 का wait 1-1 है, 9 का 0.</p></details><p>सिर्फ valid देखने वाला monitor पाँच items बताएगा। तब scoreboard design की शिकायत करेगा, जबकि गलती monitor की है।</p>')),
 cards([
  [tx('Why a new item for each transfer?', 'हर transfer के लिए नया item क्यों?'), tx('write passes on a handle. If you reuse one object, all entries in the scoreboard queue show the last data.', 'write सिर्फ handle देता है। एक ही object दोबारा लें तो scoreboard की queue में हर जगह आखिरी data दिखेगा।')],
  [tx('May a monitor drive signals?', 'क्या monitor signals चला सकता है?'), tx('Never. It must work unchanged in a passive agent, also on a bus inside the chip.', 'कभी नहीं। उसे passive agent में, chip के अंदर के bus पर भी, बिना बदले चलना है।')],
  [tx('Where do protocol checks belong?', 'Protocol की जाँच कहाँ होनी चाहिए?'), tx('Simple timing rules as assertions in the interface. Rules over many transfers in the monitor or scoreboard.', 'समय के सरल नियम interface में assertions बनकर। कई transfers वाले नियम monitor या scoreboard में।')],
  [tx('What does the monitor do during reset?', 'Reset के समय monitor क्या करता है?'), tx('It drops the transfer it has begun and waits. Otherwise the scoreboard compares halves.', 'शुरू हुआ transfer छोड़ देता है और रुकता है। वरना scoreboard आधे transfers की तुलना करेगा।')],
  [tx('How do you test a monitor?', 'Monitor को कैसे जाँचें?'), tx('With a hand-made waveform whose transfers you have counted yourself, as in the task of today. Not with your own driver only: both may contain the same mistake.', 'हाथ से बनी waveform से, जिसके transfers आपने खुद गिने हों, जैसे आज के task में। सिर्फ अपने driver से नहीं: दोनों में एक ही गलती हो सकती है।')]])],
lab: {h: tx('Practice: count the transfers', 'अभ्यास: transfers गिनें'), text: tx('One column is one clock edge.', 'एक column एक clock edge है।'), gen() { const n = 10, v = Array.from({length: n}, () => +(rnd(0, 3) > 0)), r = Array.from({length: n}, () => rnd(0, 1)), t = rnd(0, 1); const c = v.filter((x, i) => x && r[i]).length, w = v.filter((x, i) => x && !r[i]).length; return {q: `valid: ${v.join(' ')}\nready: ${r.join(' ')}\n` + (t ? tx('In how many clocks does valid wait?', 'कितने clocks में valid रुका है?') : tx('How many transfers?', 'कितने transfers?')), a: t ? w : c, why: tx(`valid and ready both 1: ${c} times. valid 1 and ready 0: ${w} times.`, `valid और ready दोनों 1: ${c} बार। valid 1 और ready 0: ${w} बार।`)}; }},
quiz: [
 [tx('When does the monitor create an item?', 'Monitor item कब बनाता है?'), ['valid = 1', 'ready = 1', tx('valid = 1 and ready = 1 at the clock edge', 'clock edge पर valid = 1 और ready = 1'), tx('Whenever data changes', 'जब भी data बदले')], 2, tx('Equal data twice in a row is also two transfers.', 'लगातार दो बार वही data भी दो transfers हैं।')],
 [tx('All entries in the scoreboard queue have the same data. Cause?', 'Scoreboard queue की हर entry में एक ही data है। कारण?'), tx(['The design', 'The monitor reuses one object', 'The seed', 'The arbitration'], ['Design', 'Monitor एक ही object दोबारा लेता है', 'Seed', 'Arbitration']), 1, tx('Create the item inside the loop.', 'Item को loop के अंदर बनाएँ।')],
 [tx('Why does the monitor not take the items from the driver?', 'Monitor items driver से क्यों नहीं लेता?'), tx(['It would be slower', 'It would check the intention, not the pins', 'UVM forbids it', 'The types differ'], ['धीमा होगा', 'वह इरादा जाँचेगा, pins नहीं', 'UVM मना करता है', 'Types अलग हैं']), 1, tx('Driver bugs would stay hidden.', 'Driver के bugs छिपे रहेंगे।')],
 [tx('The scoreboard modifies the item it received. Problem?', 'Scoreboard मिले हुए item को बदल देता है। समस्या?'), tx(['No', 'Coverage and other listeners see the changed item', 'Only with rand fields', 'Compile error'], ['नहीं', 'Coverage और बाकी सुनने वाले बदला हुआ item देखते हैं', 'सिर्फ rand fields में', 'Compile error']), 1, tx('All listeners share one object. Clone before you change it.', 'सब सुनने वालों के पास एक ही object है। बदलने से पहले clone करें।')]],
task: tx('Turn the starter into a real monitor: one new item for each transfer, with the number of waiting clocks.', 'Starter को असली monitor बनाएँ: हर transfer का एक नया item, रुके हुए clocks की गिनती के साथ।'),
why: tx('The scoreboard reports a mismatch. How do you find out whether the monitor or the design is wrong?', 'Scoreboard mismatch बताता है। कैसे पता करेंगे कि गलती monitor की है या design की?'),
refs: [UG('section on creating the monitor', 'monitor बनाने वाला भाग'), SAL, BACK('Day 74', 'analysis port', 'analysis port')]});

day(98, {title: tx('Agent: active and passive', 'Agent: active और passive'), goal: tx('One agent class for two jobs: driving a bus, or only watching it.', 'एक agent class, दो काम: bus चलाना, या सिर्फ देखना।'),
steps: [
 step(tx('Idea', 'विचार'), tx('One switch, two shapes', 'एक switch, दो रूप'), tx('<table><tr><th></th><th>Active</th><th>Passive</th></tr><tr><td>Monitor</td><td>yes</td><td>yes</td></tr><tr><td>Driver, sequencer</td><td>yes</td><td>no</td></tr><tr><td>When?</td><td>The testbench plays the other side of the bus</td><td>A real block drives the bus, you only check</td></tr></table>', '<table><tr><th></th><th>Active</th><th>Passive</th></tr><tr><td>Monitor</td><td>हाँ</td><td>हाँ</td></tr><tr><td>Driver, sequencer</td><td>हाँ</td><td>नहीं</td></tr><tr><td>कब?</td><td>Testbench bus की दूसरी तरफ की भूमिका निभाता है</td><td>असली block bus चलाता है, आप सिर्फ जाँचते हैं</td></tr></table>') + pre(`function void build_phase(uvm_phase phase);
  super.build_phase(phase);              // fetches is_active from the config_db
  ap  = new("ap", this);
  mon = monitor::type_id::create("mon", this);
  if (get_is_active() == UVM_ACTIVE) begin
    drv = driver::type_id::create("drv", this);
    sqr = uvm_sequencer#(item)::type_id::create("sqr", this);
  end
endfunction

function void connect_phase(uvm_phase phase);
  super.connect_phase(phase);
  mon.ap.connect(ap);                    // port to port: pass it upwards
  if (get_is_active() == UVM_ACTIVE)
    drv.seq_item_port.connect(sqr.seq_item_export);
endfunction`)),
 step(tx('Reuse', 'दोबारा इस्तेमाल'), tx('From block to chip', 'Block से chip तक'), tx('<p>At block level you drive the FIFO input: agent active. In the full chip the DMA block drives the same wires. You keep the agent, set it to passive, and your scoreboard and coverage go on working.</p>', '<p>Block level पर आप FIFO का input चलाते हैं: agent active. पूरे chip में वही तार DMA block चलाता है। Agent वही रहता है, passive कर देते हैं, और आपका scoreboard और coverage चलते रहते हैं।</p>') + pre(`// in the test or env, before the agent is created
uvm_config_db#(uvm_active_passive_enum)::set(
    this, "env.in_agt", "is_active", UVM_PASSIVE);`) + tx('<p>The type must be exactly <code>uvm_active_passive_enum</code>. The name is <code>is_active</code>. UVM 1.2 also accepts int and a few other types, but do not rely on that.</p>', '<p>Type ठीक <code>uvm_active_passive_enum</code> होना चाहिए, नाम <code>is_active</code>. UVM 1.2 int और कुछ दूसरे types भी लेता है, पर उस पर निर्भर न रहें।</p>')),
 cards([
  [tx('Why does the agent have its own analysis port?', 'Agent का अपना analysis port क्यों?'), tx('The env connects to agt.ap and need not know what is inside. You can change the monitor without touching the env.', 'Env agt.ap से जुड़ता है और अंदर की बात नहीं जानता। Env छुए बिना monitor बदल सकते हैं।')],
  [tx('is_active is ignored. First suspicion?', 'is_active का असर नहीं। पहला शक?'), tx('super.build_phase is missing in your agent, or the path in the set call does not match.', 'आपके agent में super.build_phase नहीं है, या set का path नहीं मिलता।')],
  [tx('Which direction: mon.ap.connect(ap) or ap.connect(mon.ap)?', 'दिशा कौन सी: mon.ap.connect(ap) या ap.connect(mon.ap)?'), tx('mon.ap.connect(ap). The inner port, where write is called, connects outwards.', 'mon.ap.connect(ap). अंदर का port, जहाँ write बुलाया जाता है, बाहर की ओर जुड़ता है।')],
  [tx('What else can be in an agent?', 'Agent में और क्या हो सकता है?'), tx('A config object, a coverage collector and protocol checks for this bus. The scoreboard belongs in the env, because it compares several buses.', 'Config object, coverage collector और इस bus की protocol जाँच। Scoreboard env में होता है, क्योंकि वह कई buses की तुलना करता है।')],
  [tx('How many agents does the FIFO need?', 'FIFO को कितने agents चाहिए?'), tx('Two for an async FIFO: one for the write side, one for the read side, each with its own clock. For a small sync FIFO one can be enough.', 'Async FIFO को दो: एक write side, एक read side, दोनों की अपनी clock. छोटे sync FIFO में एक भी काफी हो सकता है।')]])],
lab: {h: tx('Practice: count the components', 'अभ्यास: components गिनें'), text: tx('Active agent: agent, driver, sequencer, monitor. Passive agent: agent, monitor. Count test and env as well.', 'Active agent: agent, driver, sequencer, monitor. Passive agent: agent, monitor. Test और env भी गिनें।'), gen() { const a = rnd(1, 4), p = rnd(0, 4), s = rnd(0, 1), c = rnd(0, 2); return {q: tx(`Active agents: ${a}\nPassive agents: ${p}\nScoreboards: ${s}\nCoverage collectors in the env: ${c}\nHow many components in total?`, `Active agents: ${a}\nPassive agents: ${p}\nScoreboards: ${s}\nEnv में coverage collectors: ${c}\nकुल कितने components?`), a: 2 + 4 * a + 2 * p + s + c, why: `2 + 4×${a} + 2×${p} + ${s} + ${c} = ${2 + 4 * a + 2 * p + s + c}`}; }},
quiz: [
 [tx('What is always in an agent?', 'Agent में हमेशा क्या होता है?'), ['driver', 'sequencer', 'monitor', 'scoreboard'], 2, tx('Active or passive, it must watch.', 'Active हो या passive, देखना तो है ही।')],
 [tx('Two agents, both active, on the same wires. What happens?', 'एक ही तारों पर दो active agents. क्या होगा?'), tx(['Twice the speed', 'Two drivers fight over the bus', 'UVM makes one passive', 'Nothing'], ['दुगनी speed', 'दो drivers bus पर लड़ेंगे', 'UVM एक को passive कर देगा', 'कुछ नहीं']), 1, tx('One of them must be passive.', 'उनमें से एक passive होना चाहिए।')],
 [tx('Default value of is_active?', 'is_active की default value?'), ['UVM_PASSIVE', 'UVM_ACTIVE', '0', tx('There is none', 'कोई नहीं')], 1, tx('To watch only, you must say so.', 'सिर्फ देखना हो तो बताना पड़ेगा।')],
 [tx('In a passive agent connect_phase stops with a null error. Cause?', 'Passive agent में connect_phase null error पर रुकती है। कारण?'), tx(['The monitor is missing', 'connect is called on drv although drv was not built', 'Wrong clock', 'Missing objection'], ['Monitor नहीं है', 'drv पर connect बुलाया, जबकि drv बना ही नहीं', 'गलत clock', 'Objection नहीं']), 1, tx('The same condition belongs in build and in connect.', 'वही शर्त build और connect दोनों में चाहिए।')]],
task: tx('The starter always builds everything and its analysis port is dead. Make it a proper agent for both modes.', 'Starter हमेशा सब कुछ बनाता है और उसका analysis port बेकार पड़ा है। उसे दोनों modes का सही agent बनाएँ।'),
why: tx('Saturday work: draw your UVM agent for your own FIFO. Which signals go into the interface, and which fields into the item?', 'शनिवार का काम: अपने FIFO का UVM agent बनाएँ। कौन से signals interface में जाएँगे और कौन से fields item में?'),
refs: [UG('sections on creating the agent and on reusable components', 'agent और reusable components वाले भाग'), CR('uvm_agent', 'is_active and get_is_active', 'is_active और get_is_active'), BACK('Day 72', 'config_db', 'config_db')]});

/* ===== Week 21: sequences and scoreboard ===== */
day(99, {title: 'Sequence', goal: tx('A sequence is a recipe for traffic. Small recipes are combined into large ones.', 'Sequence traffic की recipe है। छोटी recipes मिलकर बड़ी बनती हैं।'),
steps: [
 frames(tx('One item', 'एक item'), tx('What happens between sequence and driver?', 'Sequence और driver के बीच क्या होता है?'), '', [
  ['create', tx('The sequence makes a new item with the factory.', 'Sequence factory से नया item बनाता है।')],
  ['start_item(req)', tx('It asks the sequencer for a turn and waits until the driver is ready and it is chosen.', 'Sequencer से बारी माँगता है और रुकता है, जब तक driver तैयार न हो और इसे चुना न जाए।')],
  ['randomize', tx('Only now choose the values. They can depend on what is true at this moment, for example how full the FIFO is.', 'Values अब चुनें। वे इस पल की हालत पर निर्भर हो सकती हैं, जैसे FIFO कितना भरा है।')],
  ['finish_item(req)', tx('The item goes to the driver. The sequence waits for item_done.', 'Item driver के पास जाता है। Sequence item_done का इंतज़ार करता है।')],
  [tx('Next item', 'अगला item'), tx('No time may pass between start_item and finish_item, because the driver is waiting.', 'start_item और finish_item के बीच समय नहीं बीतना चाहिए, क्योंकि driver इंतज़ार में है।')]]),
 step(tx('Build up', 'जोड़ना'), tx('Sequences that start sequences', 'Sequences जो sequences चलाते हैं'), pre(`class burst extends uvm_sequence #(item);
  \`uvm_object_utils(burst)
  rand int n;
  bit      wr;
  constraint c_n { n inside {[1:8]}; }
  ...
  task body();
    repeat (n) begin
      req = item::type_id::create("req");
      start_item(req);
      if (!req.randomize() with { wr == local::wr; })
        \`uvm_error("RND", "randomize failed")
      finish_item(req);
    end
  endtask
endclass

class fill_drain extends uvm_sequence #(item);
  ...
  task body();
    burst b = burst::type_id::create("b");
    b.wr = 1;  b.n = 4;
    b.start(m_sequencer, this);       // same sequencer, I am the parent`) + tx('<p>Note <code>local::wr</code>: without it, wr means the wr of the item on both sides, and the line says "wr equals itself".</p>', '<p><code>local::wr</code> पर ध्यान दें: इसके बिना wr दोनों तरफ item का wr है, और line का मतलब बनता है "wr अपने बराबर है"।</p>')),
 cards([
  [tx('What starts body()?', 'body() को कौन चलाता है?'), tx('seq.start(sqr). It returns when body is finished. Do not call body yourself.', 'seq.start(sqr). body पूरा होने पर लौटता है। body खुद न बुलाएँ।')],
  [tx('What does `uvm_do do?', '`uvm_do क्या करता है?'), tx('create, start_item, randomize and finish_item in one line. Short, but hard to debug. Write the four steps while you learn.', 'create, start_item, randomize और finish_item एक line में। छोटा, पर debug करना कठिन। सीखते समय चारों कदम लिखें।')],
  [tx('What is m_sequencer?', 'm_sequencer क्या है?'), tx('The handle of the sequencer on which the sequence runs. start sets it.', 'जिस sequencer पर sequence चल रहा है उसका handle. start इसे लगाता है।')],
  [tx('And p_sequencer?', 'और p_sequencer?'), tx('The same sequencer with your own class type. `uvm_declare_p_sequencer creates it, so you can reach your own fields.', 'वही sequencer, पर आपकी class के type में। `uvm_declare_p_sequencer इसे बनाता है, ताकि आप अपने fields तक पहुँचें।')],
  [tx('Where should objections be raised?', 'Objection कहाँ उठाएँ?'), tx('Usually in the test, around start. Then the sequence can be used anywhere.', 'आमतौर पर test में, start के आसपास। तब sequence कहीं भी काम आता है।')]])],
lab: {h: tx('Practice: count the items', 'अभ्यास: items गिनें'), text: tx('How many items reach the driver?', 'Driver तक कितने items पहुँचते हैं?'), gen() { const a = rnd(2, 6), b = rnd(1, 5), r = rnd(2, 5), x = rnd(0, 3); return {q: `burst.body(n):  repeat (n) one item\nmix.body():     burst(${a}); burst(${b});\ntop.body():     repeat (${r}) mix;${x ? `  burst(${x});` : ''}\ntop.start(sqr);`, a: r * (a + b) + x, why: `${r} × (${a} + ${b})${x ? ' + ' + x : ''} = ${r * (a + b) + x}`}; }},
quiz: [
 [tx('Right order?', 'सही क्रम?'), ['randomize, start_item, finish_item, create', 'create, start_item, randomize, finish_item', 'start_item, create, finish_item, randomize', 'create, finish_item, start_item, randomize'], 1, tx('Randomize as late as possible.', 'जितना देर से हो सके randomize करें।')],
 [tx('randomize() with { wr == wr; } in a sequence that has its own wr. What happens?', 'ऐसे sequence में randomize() with { wr == wr; } जिसमें अपना wr है। क्या होगा?'), tx(['The item takes the wr of the sequence', 'Nothing is constrained, wr is random', 'A compile error', 'wr is always 1'], ['Item sequence का wr लेता है', 'कोई रोक नहीं, wr random है', 'Compile error', 'wr हमेशा 1']), 1, tx('Write local::wr for the outer variable.', 'बाहर वाले variable के लिए local::wr लिखें।')],
 [tx('A sequence is an object. What follows?', 'Sequence एक object है। इससे क्या निकलता है?'), tx(['It has a build_phase', 'It can be created at any time during the run', 'It appears in the UVM tree', 'It must be created in connect_phase'], ['उसमें build_phase है', 'वह run के बीच कभी भी बन सकता है', 'वह UVM tree में दिखता है', 'उसे connect_phase में बनाना ज़रूरी है']), 1, tx('Components are fixed after build, sequences are not.', 'Components build के बाद तय हैं, sequences नहीं।')],
 [tx('Why nest sequences?', 'Sequences के अंदर sequences क्यों?'), tx(['It runs faster', 'Small tested pieces give many scenarios', 'UVM demands it', 'To save memory'], ['तेज़ चलता है', 'छोटे जाँचे हुए टुकड़ों से कई scenarios बनते हैं', 'UVM की शर्त है', 'Memory बचाने के लिए']), 1, tx('fill, drain and mixed are all made from burst.', 'fill, drain और mixed सब burst से बनते हैं।')]],
task: tx('Write two sequences: a burst with a random length, and fill_drain that uses the burst twice.', 'दो sequences लिखें: random लंबाई का burst, और fill_drain जो burst को दो बार इस्तेमाल करता है।'),
why: tx('Which five sequences would you write for your FIFO? Give each a name and say in one line which bug it could find.', 'अपने FIFO के लिए कौन से पाँच sequences लिखेंगे? हर एक का नाम दें और एक line में बताएँ कि वह कौन सा bug पकड़ सकता है।'),
refs: [UG('sections on sequences and on advanced sequence control', 'sequences और advanced sequence control वाले भाग'), CR('uvm_sequence_base', 'start, start_item and finish_item', 'start, start_item और finish_item'), LRM('18.7', 'in-line constraints and local::', 'in-line constraints और local::')]});

day(100, {title: 'Virtual sequence', goal: tx('One conductor for several sequencers: write side and read side act together. This is also lesson 100!', 'कई sequencers का एक संचालक: write side और read side मिलकर चलते हैं। और यह 100वाँ पाठ है!'),
steps: [
 step(tx('Idea', 'विचार'), tx('The conductor plays no instrument', 'संचालक खुद कोई वाद्य नहीं बजाता'), tx('<p>To test "write while full, then read and write together", two agents must be coordinated. A virtual sequence sends no items of its own. It starts other sequences on the right sequencers at the right time.</p>', '<p>"Full पर write, फिर read और write साथ" जाँचने के लिए दो agents में तालमेल चाहिए। Virtual sequence अपने items नहीं भेजता। वह दूसरे sequences को सही sequencer पर सही समय चलाता है।</p>') + pre(`class vseq extends uvm_sequence;
  \`uvm_object_utils(vseq)
  uvm_sequencer #(item) wr_sqr, rd_sqr;    // set by the test
  ...
  task body();
    init.start(wr_sqr);        // first alone
    fork                       // then both together
      wr_s.start(wr_sqr);
      rd_s.start(rd_sqr);
    join
    last.start(rd_sqr);        // when both are finished
  endtask
endclass

// in the test
v.wr_sqr = env.wr_agt.sqr;
v.rd_sqr = env.rd_agt.sqr;
v.start(null);`) + tx('<p>start(null): the virtual sequence itself needs no sequencer.</p>', '<p>start(null): virtual sequence को खुद sequencer नहीं चाहिए।</p>')),
 step('fork', tx('join, join_any or join_none?', 'join, join_any या join_none?'), tx('<p>You know these from Day 42. Here the choice decides your scenario: with join the next step waits for both sides. Try it.</p>', '<p>ये आप Day 42 से जानते हैं। यहाँ यही चुनाव आपका scenario तय करता है: join में अगला कदम दोनों sides का इंतज़ार करता है। आज़माएँ।</p>'), {w: 'forkj'}),
 cards([
  [tx('Virtual sequencer: is it needed?', 'Virtual sequencer: क्या ज़रूरी है?'), tx('No. It is a component that only holds the handles of the real sequencers. Handles directly in the virtual sequence do the same with less code. You will see both in companies.', 'नहीं। यह एक component है जिसमें सिर्फ असली sequencers के handles रहते हैं। Virtual sequence में सीधे handles कम code में यही करते हैं। Companies में दोनों मिलेंगे।')],
  [tx('What is "virtual" about it?', 'इसमें "virtual" क्या है?'), tx('Only that it has no driver of its own. It has nothing to do with the keyword virtual.', 'सिर्फ यह कि उसका अपना driver नहीं है। virtual keyword से कोई संबंध नहीं।')],
  [tx('Why not start two sequences from the test?', 'Test से ही दो sequences क्यों न चलाएँ?'), tx('That works, but the scenario is then stuck in one test. As a virtual sequence it can be reused and combined.', 'चलेगा, पर तब scenario एक test में बंद रहता है। Virtual sequence बनकर वह दोबारा काम आता है और जुड़ सकता है।')],
  [tx('A handle is null at start. What do you see?', 'start के समय handle null है। क्या दिखेगा?'), tx('A null error or a UVM fatal inside the item call, far away from the cause. Check the handles at the beginning of body and stop with your own message.', 'Item call के अंदर null error या UVM fatal, असली कारण से दूर। body की शुरुआत में handles जाँचें और अपने message से रोकें।')],
  [tx('join_any instead of join: typical bug?', 'join की जगह join_any: आम bug?'), tx('The test goes on, drops its objection, and the slower side is cut off in the middle.', 'Test आगे बढ़ता है, objection हटाता है, और धीमी side बीच में कट जाती है।')]])],
lab: {h: tx('Practice: when is the scenario finished?', 'अभ्यास: scenario कब पूरा होगा?'), text: tx('Every item takes the given time. The two sides have separate drivers.', 'हर item दिया हुआ समय लेता है। दोनों sides के drivers अलग हैं।'), gen() { const i = rnd(1, 4), w = rnd(2, 9), r = rnd(2, 9), tw = 10, tr = pick([10, 20]), l = rnd(1, 3); const A = i * tw, B = w * tw, C = r * tr, D = l * tr; return {q: `write item: ${tw} ns, read item: ${tr} ns\ninit(${i}) on wr_sqr;\nfork\n  wr(${w}) on wr_sqr;\n  rd(${r}) on rd_sqr;\njoin\nlast(${l}) on rd_sqr;\n` + tx('End in ns?', 'अंत कितने ns पर?'), a: A + Math.max(B, C) + D, why: `${A} + max(${B}, ${C}) + ${D} = ${A + Math.max(B, C) + D}`}; }},
quiz: [
 [tx('What does a virtual sequence send to its own driver?', 'Virtual sequence अपने driver को क्या भेजता है?'), tx(['Items', 'Nothing, it has none', 'Responses', 'Phases'], ['Items', 'कुछ नहीं, उसका driver है ही नहीं', 'Responses', 'Phases']), 1, tx('It starts other sequences.', 'वह दूसरे sequences चलाता है।')],
 [tx('Write and read should run at the same time. Which one?', 'Write और read एक साथ चलने चाहिए। कौन सा?'), tx(['start one after the other', 'fork ... join', 'Two tests', 'Higher priority'], ['एक के बाद एक start', 'fork ... join', 'दो tests', 'ऊँची priority']), 1, tx('start waits until the sequence is finished.', 'start तब तक रुकता है जब तक sequence पूरा न हो।')],
 [tx('Both sequences are started on the same sequencer with fork. Result?', 'fork से दोनों sequences एक ही sequencer पर चलाए। परिणाम?'), tx(['Truly parallel', 'Their items are interleaved, one at a time', 'An error', 'Only the first one runs'], ['सच में साथ-साथ', 'उनके items बारी-बारी से, एक समय में एक', 'Error', 'सिर्फ पहला चलता है']), 1, tx('One driver can do one item at a time.', 'एक driver एक समय में एक item करता है।')],
 [tx('Where do the sequencer handles come from?', 'Sequencer के handles कहाँ से आते हैं?'), tx(['UVM finds them', 'The test or env sets them before start', 'From the driver', 'From the scoreboard'], ['UVM खुद ढूँढता है', 'Test या env start से पहले लगाता है', 'Driver से', 'Scoreboard से']), 1, tx('Forgetting this gives a null error.', 'भूलने पर null error आता है।')]],
task: tx('Repair the virtual sequence: the two sides must run together, and the last step comes when both have finished.', 'Virtual sequence ठीक करें: दोनों sides साथ चलें, और आखिरी कदम दोनों के पूरा होने पर आए।'),
why: tx('Describe a scenario for an async FIFO that needs a virtual sequence. What is the exact order on both sides?', 'Async FIFO का ऐसा scenario बताएँ जिसमें virtual sequence चाहिए। दोनों sides पर ठीक क्रम क्या है?'),
refs: [UG('section on virtual sequences', 'virtual sequences वाला भाग'), BACK('Day 42', 'fork and join', 'fork और join'), SAL]});

day(101, {title: 'Scoreboard', goal: tx('The scoreboard decides right or wrong. It must notice three things: wrong, too many, too few.', 'Scoreboard सही-गलत तय करता है। उसे तीन बातें पकड़नी हैं: गलत, ज़्यादा, कम।'),
steps: [
 step(tx('Play', 'खेलें'), tx('You are the design', 'अब design आप हैं'), tx('<p>Send items in, let them out, and make mistakes on purpose. Lose one item and watch when the scoreboard notices.</p>', '<p>Items अंदर भेजें, बाहर निकालें, और जान-बूझकर गलती करें। एक item खोएँ और देखें कि scoreboard को कब पता चलता है।</p>'), {w: 'sbq'}),
 step('Code', tx('Two inputs, one queue', 'दो inputs, एक queue'), pre(`\`uvm_analysis_imp_decl(_in)       // outside the class
\`uvm_analysis_imp_decl(_out)

class scoreboard extends uvm_scoreboard;
  uvm_analysis_imp_in  #(item, scoreboard) in_i;
  uvm_analysis_imp_out #(item, scoreboard) out_i;
  item expected[$];
  ...
  function void write_in(item t);          // from the input monitor
    expected.push_back(t);
  endfunction

  function void write_out(item t);         // from the output monitor
    item e;
    if (expected.size() == 0) begin
      \`uvm_error("SB_EXTRA", ...)
      return;
    end
    e = expected.pop_front();
    if (!t.compare(e)) \`uvm_error("SB_DATA", ...)
  endfunction

  function void check_phase(uvm_phase phase);
    if (expected.size() > 0) \`uvm_error("SB_LOST", ...)
  endfunction`) + tx('<p>A class can have only one method called write. The macro makes imps that call write_in and write_out instead.</p>', '<p>एक class में write नाम का एक ही method हो सकता है। Macro ऐसे imps बनाता है जो write_in और write_out बुलाते हैं।</p>')),
 cards([
  [tx('In-order and out-of-order scoreboard?', 'In-order और out-of-order scoreboard?'), tx('In order: a queue, as for a FIFO. Out of order: an associative array with the id as the key, for buses such as AXI.', 'In-order: queue, जैसे FIFO में। Out-of-order: id को key बनाकर associative array, जैसे AXI bus में।')],
  [tx('What is a reference model?', 'Reference model क्या है?'), tx('Code that computes the expected output from the input, without timing. For a FIFO the queue itself is the model.', 'Code जो input से अपेक्षित output निकालता है, timing के बिना। FIFO के लिए queue ही model है।')],
  [tx('Two monitors write at the same time. Which write comes first?', 'दो monitors एक ही समय write करते हैं। पहले कौन?'), tx('Not defined. If an item can go in and out in the same time step, your scoreboard must handle both orders.', 'तय नहीं है। अगर item उसी समय अंदर और बाहर जा सकता है तो scoreboard को दोनों क्रम सँभालने होंगे।')],
  [tx('Your scoreboard has never reported an error. Good?', 'Scoreboard ने कभी error नहीं दिया। अच्छा है?'), tx('Unknown. Put a bug into the design on purpose and see whether it is found. Also print the number of matches: 0 matches means nothing was checked.', 'कह नहीं सकते। Design में जान-बूझकर bug डालें और देखें कि पकड़ा गया या नहीं। Matches की संख्या भी छापें: 0 matches यानी कुछ जाँचा ही नहीं।')],
  [tx('One item is lost. How many errors follow?', 'एक item खो गया। कितने errors आएँगे?'), tx('In an in-order queue nearly every following compare fails. Always look at the first error, not at the last.', 'In-order queue में उसके बाद लगभग हर compare fail होता है। हमेशा पहला error देखें, आखिरी नहीं।')]])],
lab: {h: tx('Practice: how many errors?', 'अभ्यास: कितने errors?'), text: tx('In-order scoreboard. SB_DATA for each wrong compare, SB_EXTRA for each output without an expected item, SB_LOST once if something is left. Count all errors.', 'In-order scoreboard. हर गलत तुलना पर SB_DATA, बिना अपेक्षित item के हर output पर SB_EXTRA, अंत में कुछ बचा हो तो एक SB_LOST. सारे errors गिनें।'), gen() { const n = rnd(4, 6), I = Array.from({length: n}, (_, i) => 10 + i), t = rnd(0, 3), k = rnd(1, n - 2); let O = [...I]; if (t === 0) O[k] = 77; if (t === 1) O.splice(k, 1); if (t === 2) O.splice(k, 0, O[k]); if (t === 3) [O[k], O[k + 1]] = [O[k + 1], O[k]]; let d = 0, x = 0; O.forEach((v, i) => { if (i >= n) x++; else if (v !== I[i]) d++; }); const l = +(O.length < n); return {q: `in:  ${I.join(' ')}\nout: ${O.join(' ')}\n` + tx('How many errors?', 'कितने errors?'), a: d + x + l, why: `SB_DATA ${d}, SB_EXTRA ${x}, SB_LOST ${l}. ` + [tx('One wrong word.', 'एक शब्द गलत।'), tx('One word is missing, so all later words are compared with the wrong partner.', 'एक शब्द गायब है, इसलिए बाद के सब शब्द गलत साथी से मिलाए जाते हैं।'), tx('One word came twice and shifts all later ones.', 'एक शब्द दो बार आया और बाद के सब खिसक गए।'), tx('Two words are swapped, so both compares fail.', 'दो शब्द आपस में बदल गए, इसलिए दोनों तुलनाएँ fail.')][t]}; }},
quiz: [
 [tx('The design swallows the last item. Which check finds it?', 'Design आखिरी item निगल जाता है। कौन सी जाँच पकड़ेगी?'), ['write_out', 'write_in', 'check_phase', 'build_phase'], 2, tx('No output comes, so write_out is never called for it.', 'Output आता ही नहीं, इसलिए उसके लिए write_out बुलाया नहीं जाता।')],
 [tx('Why `uvm_analysis_imp_decl?', '`uvm_analysis_imp_decl क्यों?'), tx(['For speed', 'Two inputs need two different write methods', 'For coverage', 'For the factory'], ['Speed के लिए', 'दो inputs को दो अलग write methods चाहिए', 'Coverage के लिए', 'Factory के लिए']), 1, tx('The suffix makes write_in and write_out.', 'Suffix से write_in और write_out बनते हैं।')],
 [tx('Test passes with 0 errors and 0 matches. Verdict?', 'Test 0 errors और 0 matches से pass. फैसला?'), tx(['Fine', 'Worthless, nothing was compared', 'Design bug', 'Seed problem'], ['ठीक', 'बेकार, कुछ मिलाया ही नहीं', 'Design bug', 'Seed की समस्या']), 1, tx('Report the number of matches and fail at 0.', 'Matches की संख्या बताएँ और 0 पर fail करें।')],
 [tx('Responses come back out of order, each with an id. Expected values are stored in?', 'Responses अलग क्रम में आते हैं, हर एक में id है। अपेक्षित values कहाँ रखें?'), tx(['One queue', 'An associative array with the id as key', 'A mailbox', 'A single variable'], ['एक queue', 'id को key बनाकर associative array', 'Mailbox', 'एक variable']), 1, tx('With several per id: a queue for each id.', 'एक id पर कई हों तो हर id की एक queue.')]],
task: tx('Complete the scoreboard. The testbench feeds four of them: correct, wrong data, one item too many, one item lost.', 'Scoreboard पूरा करें। Testbench ऐसे चार scoreboards चलाता है: सही, गलत data, एक item ज़्यादा, एक item गायब।'),
why: tx('How would you prove to your manager that your scoreboard works?', 'अपने manager को कैसे साबित करेंगे कि आपका scoreboard काम करता है?'),
refs: [UG('section on scoreboards', 'scoreboards वाला भाग'), CR('uvm_analysis_imp_decl', 'the macro for several inputs', 'कई inputs का macro'), BACK('Days 28 and 74', 'queues and analysis ports', 'queues और analysis ports')]});

day(102, {title: 'Environment', goal: tx('The env puts the parts together. A config object decides its shape, so no code has to be edited.', 'Env हिस्सों को जोड़ता है। उसका रूप config object तय करता है, इसलिए code नहीं बदलना पड़ता।'),
steps: [
 step(tx('Map', 'नक्शा'), tx('A complete env for the async FIFO', 'Async FIFO का पूरा env'), tx('<p>Two agents, one scoreboard, one coverage collector. Click each box and read its connections.</p>', '<p>दो agents, एक scoreboard, एक coverage collector. हर डिब्बे पर click करें और उसके जोड़ पढ़ें।</p>'), {w: 'tree', arg: {nodes: [
  ['env', 'fifo_env', tx('Reads env_cfg, creates the children, connects them. Contains no stimulus.', 'env_cfg पढ़ता है, children बनाता है, उन्हें जोड़ता है। इसमें stimulus नहीं होता।')],
  ['env.wr_agt', 'fifo_agent', tx('Write side, wr_clk. wr_agt.ap goes to sb.in_i and to cov.', 'Write side, wr_clk. wr_agt.ap sb.in_i और cov से जुड़ता है।')],
  ['env.rd_agt', 'fifo_agent', tx('Read side, rd_clk. rd_agt.ap goes to sb.out_i.', 'Read side, rd_clk. rd_agt.ap sb.out_i से जुड़ता है।')],
  ['env.sb', 'scoreboard', tx('Two imps: in_i and out_i. Built only if cfg.has_sb is 1.', 'दो imps: in_i और out_i. सिर्फ तब बनता है जब cfg.has_sb 1 हो।')],
  ['env.cov', 'uvm_subscriber', tx('Counts fill levels, full, empty and simultaneous access.', 'भराव के स्तर, full, empty और एक साथ access गिनता है।')]]}}),
 step(tx('Config', 'Config'), tx('A shape on order', 'ज़रूरत के हिसाब से रूप'), pre(`class env_cfg extends uvm_object;
  \`uvm_object_utils(env_cfg)
  int n_agents = 1;
  bit has_sb   = 1;
  ...
class env extends uvm_env;
  ...
  function void build_phase(uvm_phase phase);
    super.build_phase(phase);
    if (!uvm_config_db#(env_cfg)::get(this, "", "cfg", cfg))
      cfg = env_cfg::type_id::create("cfg");      // sensible defaults
    agt = new[cfg.n_agents];                      // array of handles
    foreach (agt[i])                              // now the objects
      agt[i] = agent::type_id::create($sformatf("agt%0d", i), this);
    if (cfg.has_sb)
      sb = scoreboard::type_id::create("sb", this);
  endfunction`) + tx('<p>new[...] makes only empty handles. Each agent still needs its own create, with its own name. Two children with the same name are an error.</p>', '<p>new[...] सिर्फ खाली handles बनाता है। हर agent को अपना create और अपना नाम चाहिए। एक ही नाम के दो children error हैं।</p>')),
 cards([
  [tx('Why a config object and not ten config_db entries?', 'Config object क्यों, दस config_db entries क्यों नहीं?'), tx('One get, one place, and the compiler checks the field names. Strings in config_db are checked by nobody.', 'एक get, एक जगह, और field के नाम compiler जाँचता है। config_db के strings कोई नहीं जाँचता।')],
  [tx('What does not belong in the env?', 'Env में क्या नहीं होना चाहिए?'), tx('Stimulus and test-specific settings. They belong in sequences and tests.', 'Stimulus और किसी एक test की settings. वे sequences और tests में जाते हैं।')],
  [tx('Can an env contain another env?', 'क्या env के अंदर env हो सकता है?'), tx('Yes. That is how block environments are reused at chip level, with passive agents.', 'हाँ। Block के environments chip level पर ऐसे ही दोबारा काम आते हैं, passive agents के साथ।')],
  [tx('How do you see whether everything was built?', 'सब कुछ बना या नहीं, कैसे देखें?'), tx('uvm_top.print_topology() in end_of_elaboration_phase prints the tree.', 'end_of_elaboration_phase में uvm_top.print_topology() tree छापता है।')],
  [tx('Why switch the scoreboard off at all?', 'Scoreboard बंद ही क्यों करें?'), tx('For tests that break the rules on purpose, such as reset in the middle. Use it rarely, and say so in the log.', 'जो tests जान-बूझकर नियम तोड़ते हैं, जैसे बीच में reset, उनके लिए। कम इस्तेमाल करें, और log में लिखें।')]])],
lab: {h: tx('Practice: count the connections', 'अभ्यास: जोड़ गिनें'), text: tx('Every active agent connects its driver once and its monitor port once. A passive agent connects only its monitor port. The env joins each agent to the scoreboard, and to the coverage if there is one.', 'हर active agent अपना driver एक बार और monitor का port एक बार जोड़ता है। Passive agent सिर्फ monitor का port. Env हर agent को scoreboard से, और coverage हो तो उससे भी जोड़ता है।'), gen() { const a = rnd(1, 4), p = rnd(0, 3), c = rnd(0, 1), s = rnd(0, 3) ? 1 : 0; const r = 2 * a + p + (a + p) * (s + c); return {q: tx(`Active: ${a}, passive: ${p}\nhas_sb = ${s}, has_cov = ${c}\nHow many connect calls in total?`, `Active: ${a}, passive: ${p}\nhas_sb = ${s}, has_cov = ${c}\nकुल कितने connect calls?`), a: r, why: tx(`Inside the agents 2×${a} + ${p} = ${2 * a + p}. In the env ${a + p} × ${s + c} = ${(a + p) * (s + c)}. Total ${r}.`, `Agents के अंदर 2×${a} + ${p} = ${2 * a + p}. Env में ${a + p} × ${s + c} = ${(a + p) * (s + c)}. कुल ${r}.`)}; }},
quiz: [
 [tx('agt = new[3]; and nothing else. What is agt[1]?', 'agt = new[3]; और कुछ नहीं। agt[1] क्या है?'), tx(['An agent', 'null', 'A copy of agt[0]', 'An error'], ['एक agent', 'null', 'agt[0] की copy', 'Error']), 1, tx('The array exists, the agents do not yet.', 'Array बन गया, agents अभी नहीं।')],
 [tx('has_sb = 0. What must connect_phase do?', 'has_sb = 0. connect_phase को क्या करना होगा?'), tx(['Connect as always', 'Leave out the connection to sb', 'Create sb', 'Call $finish'], ['हमेशा की तरह जोड़ना', 'sb वाला जोड़ छोड़ना', 'sb बनाना', '$finish बुलाना']), 1, tx('Otherwise it calls something on a null handle.', 'वरना null handle पर कुछ बुलाया जाएगा।')],
 [tx('Where does a test set env_cfg?', 'Test env_cfg कहाँ लगाता है?'), tx(['In build_phase, before the env reads it', 'In run_phase', 'In report_phase', 'In the driver'], ['build_phase में, env के पढ़ने से पहले', 'run_phase में', 'report_phase में', 'Driver में']), 0, tx('The build_phase of the env runs after that of the test.', 'Env की build_phase test की build_phase के बाद चलती है।')],
 [tx('Which part of an env is most often reused at chip level?', 'Chip level पर env का कौन सा हिस्सा सबसे ज़्यादा दोबारा काम आता है?'), tx(['The tests', 'Monitors, scoreboard and coverage', 'The clock generator', 'The drivers'], ['Tests', 'Monitors, scoreboard और coverage', 'Clock generator', 'Drivers']), 1, tx('In the chip real blocks drive the buses.', 'Chip में buses असली blocks चलाते हैं।')]],
task: tx('Build an env whose number of agents and scoreboard depend on a config object. Without a config it must still work.', 'ऐसा env बनाएँ जिसमें agents की संख्या और scoreboard config object पर निर्भर हों। Config न मिले तब भी चलना चाहिए।'),
why: tx('A colleague copies your env for a second project and edits it. Which config fields would have made the copy unnecessary?', 'एक साथी आपके env की copy बनाकर दूसरे project के लिए बदलता है। कौन से config fields होते तो copy की ज़रूरत न पड़ती?'),
refs: [UG('sections on creating the environment and on configuration', 'environment और configuration वाले भाग'), SAL, BACK('Days 72 and 98', 'config_db and agent', 'config_db और agent')]});

day(103, {title: tx('Test and regression', 'Test और regression'), goal: tx('Small tests, one base class, hundreds of runs. This is what a verification engineer watches every morning.', 'छोटे tests, एक base class, सैकड़ों runs. Verification engineer हर सुबह यही देखता है।'),
steps: [
 step('Test', tx('The base test does the work', 'काम base test करता है'), pre(`class base_test extends uvm_test;
  // builds the env, starts smoke_seq, prints the verdict
  task run_phase(uvm_phase phase);
    smoke_seq s = smoke_seq::type_id::create("s");   // through the factory
    phase.raise_objection(this);
    s.start(env.agt.sqr);
    phase.drop_objection(this);
  endtask

class full_test extends base_test;
  function void build_phase(uvm_phase phase);
    smoke_seq::type_id::set_type_override(full_seq::get_type());
    super.build_phase(phase);
  endfunction`) + tx('<p>full_test has no run_phase of its own. It only tells the factory to make a full_seq wherever a smoke_seq is asked for. This works only because base_test uses create and full_seq extends smoke_seq.</p>', '<p>full_test की अपनी run_phase नहीं है। वह सिर्फ factory से कहता है कि जहाँ smoke_seq माँगा जाए वहाँ full_seq बनाओ। यह इसलिए चलता है कि base_test create इस्तेमाल करता है और full_seq, smoke_seq से निकला है।</p>')),
 step('Regression', tx('From one run to one thousand', 'एक run से हज़ार तक'), pre(`# compile once, run many times
for t in smoke_test full_test random_test; do
  for s in $(seq 1 50); do
    ./simv +UVM_TESTNAME=$t +ntb_random_seed=$s -l log/$t.$s.log
  done
done
grep -L "UVM_ERROR :    0" log/*.log      # files without the good line`) + tx('<p>The options for test name and seed differ by simulator: this is the VCS form. Questa uses -sv_seed, Xcelium -svseed.</p><ul><li>Save the seed with each failure. Without it you cannot repeat the run.</li><li>Look for the good line, not for the word ERROR. A run that crashed has no error line.</li><li>Sort failures by the first error message. 40 failures are often 2 bugs.</li></ul>', '<p>Test के नाम और seed के options हर simulator में अलग हैं: यह VCS का रूप है। Questa में -sv_seed, Xcelium में -svseed.</p><ul><li>हर failure के साथ seed बचाएँ। उसके बिना run दोहरा नहीं सकते।</li><li>अच्छी line खोजें, ERROR शब्द नहीं। जो run crash हुआ उसमें error line होती ही नहीं।</li><li>Failures को पहले error message से बाँटें। 40 failures अक्सर 2 bugs होते हैं।</li></ul>')),
 cards([
  [tx('What is a smoke test?', 'Smoke test क्या है?'), tx('A short test that shows the basics work. It runs before every commit. If it fails, nothing else is started.', 'छोटा test जो दिखाता है कि बुनियादी चीज़ें चलती हैं। हर commit से पहले चलता है। यह fail हो तो बाकी शुरू नहीं करते।')],
  [tx('How do you decide pass or fail?', 'Pass या fail कैसे तय करें?'), tx('No UVM_ERROR, no UVM_FATAL, the run reached its end, and at least one item was checked.', 'UVM_ERROR नहीं, UVM_FATAL नहीं, run अंत तक पहुँचा, और कम से कम एक item जाँचा गया।')],
  [tx('A random test fails with one seed in 200. What now?', '200 में से एक seed पर random test fail. अब क्या?'), tx('Repeat with the same seed and the same version, with waves on. Then shorten the test. Never dismiss it as bad luck.', 'वही seed और वही version, waves चालू करके दोहराएँ। फिर test छोटा करें। इसे संयोग कहकर कभी न छोड़ें।')],
  [tx('When do you stop adding seeds?', 'और seeds कब बंद करें?'), tx('When coverage no longer grows. Then write a directed test for the holes that remain.', 'जब coverage बढ़ना बंद हो जाए। तब बचे हुए छेदों के लिए directed test लिखें।')],
  [tx('What is coverage merging?', 'Coverage merging क्या है?'), tx('The results of all runs are put together. A bin counts as hit if any run hit it.', 'सभी runs के परिणाम जोड़ना। किसी एक run ने भी bin को छुआ तो वह hit है।')]])],
lab: {h: tx('Practice: plan a regression', 'अभ्यास: regression की योजना'), text: tx('Answer in minutes, or as a number of runs.', 'जवाब मिनटों में, या runs की संख्या में।'), gen() { const t = rnd(0, 1), n = pick([4, 5, 8, 10]), T = rnd(2, 8), s = 10 * rnd(2, 6), m = rnd(1, 4), f = pick([2, 4, 5, 10]); const runs = T * s; return t ? {q: tx(`${T} tests with ${s} seeds each, ${m} minutes per run.\n${n} licences, so ${n} runs at the same time.\nHow many minutes does the regression need?`, `${T} tests, हर एक ${s} seeds, हर run ${m} मिनट।\n${n} licences, यानी एक साथ ${n} runs.\nRegression कितने मिनट लेगा?`), a: Math.ceil(runs / n) * m, why: tx(`${runs} runs in ${Math.ceil(runs / n)} rounds of ${n}, ${m} minutes each: ${Math.ceil(runs / n) * m}.`, `${runs} runs, ${n}-${n} के ${Math.ceil(runs / n)} दौर, हर दौर ${m} मिनट: ${Math.ceil(runs / n) * m}.`)} : {q: tx(`${T} tests with ${s} seeds each. ${f} percent of the runs fail.\nHow many runs passed?`, `${T} tests, हर एक ${s} seeds. ${f} प्रतिशत runs fail.\nकितने runs pass हुए?`), a: runs - runs * f / 100, tol: 0.05, why: `${runs} × (1 - ${f / 100}) = ${+(runs - runs * f / 100).toFixed(2)}`}; }},
quiz: [
 [tx('A log has no UVM_ERROR and no summary at the end. Verdict?', 'Log में UVM_ERROR नहीं है और अंत का summary भी नहीं। फैसला?'), ['PASS', 'FAIL', tx('Skip it', 'छोड़ दें'), tx('Depends on the seed', 'Seed पर निर्भर')], 1, tx('The run crashed or was stopped.', 'Run crash हुआ या रोका गया।')],
 [tx('full_test overrides the sequence, but the short one still runs. Cause?', 'full_test sequence को override करता है, पर छोटा वाला ही चलता है। कारण?'), tx(['base_test uses new instead of create', 'Wrong seed', 'Too few licences', 'The scoreboard is off'], ['base_test create की जगह new इस्तेमाल करता है', 'गलत seed', 'Licences कम', 'Scoreboard बंद']), 0, tx('new never asks the factory.', 'new factory से कभी नहीं पूछता।')],
 [tx('What must be in every bug report from a regression?', 'Regression की हर bug report में क्या होना चाहिए?'), tx(['The name of the engineer', 'Test name, seed, version and first error', 'The complete log', 'The coverage'], ['Engineer का नाम', 'Test का नाम, seed, version और पहला error', 'पूरा log', 'Coverage']), 1, tx('With these, others can repeat the failure.', 'इनसे दूसरे लोग failure दोहरा सकते हैं।')],
 [tx('60 runs fail, all with the same first message. How many bugs do you expect?', '60 runs fail, सबका पहला message एक ही। कितने bugs की उम्मीद है?'), ['60', '30', tx('Probably one', 'शायद एक'), '0'], 2, tx('Group first, then debug one run from each group, the shortest one.', 'पहले समूह बनाएँ, फिर हर समूह का एक, सबसे छोटा run debug करें।')]],
task: tx('Write the base test with an honest verdict, and a second test that only changes the sequence through the factory. The check itself reports one planted UVM_ERROR: that one belongs there.', 'सही फैसला देने वाला base test लिखें, और दूसरा test जो factory से सिर्फ sequence बदले। जाँच खुद एक UVM_ERROR "PLANTED" देती है: वह जान-बूझकर है।'),
why: tx('Proof of May: put a small UVM testbench for your FIFO on GitHub. Write here which parts are done and which are still missing.', 'मई का सबूत: अपने FIFO का छोटा UVM testbench GitHub पर डालें। यहाँ लिखें कि कौन से हिस्से हो गए और कौन से बाकी हैं।'),
refs: [UG('section on creating a test and on command line options', 'test और command line options वाला भाग'), CR('uvm_cmdline_processor', 'all +UVM_ options', 'सारे +UVM_ options'), BACK('Days 62 and 69', 'regressions and factory', 'regressions और factory')]});
}
