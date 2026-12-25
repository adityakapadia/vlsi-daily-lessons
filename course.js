// The year's map. Each row: Monday | theme | five lessons, Monday to Friday | Saturday work.
// course.en.js holds the English text for the same rows, in the same order. Never reorder: day numbers come from here.
const MONTHS = [
 ['जनवरी','Digital और RTL की नींव','Sync FIFO का RTL और self-checking testbench GitHub पर',`
2026-12-28|FSM से timing तक|FSM का RTL और reset;Setup और hold;Metastability और 2-FF synchronizer;Sync FIFO के pointers;Full और empty|FIFO का पहला RTL और test; विभाग को email; GitHub और EDA Playground account
2027-01-04|Timing गहराई से|Setup slack की गणना;Hold violation और उसका इलाज;Clock skew और jitter;Max frequency निकालना;Clock divider और glitch|10 timing numericals, समय बाँधकर
2027-01-11|CDC और reset|MTBF की समझ;Pulse synchronizer;Handshake crossing;Multi-bit CDC की गलती;Reset synchronizer|Slow-to-fast और fast-to-slow pulse का simulation
2027-01-18|Synthesizable Verilog|Blocking और nonblocking;Latch कब बनता है;Counter और shift register;Arbiter: fixed और round robin;Parameterized RTL|FIFO को parameterized बनाना
2027-01-25|Linux, Git और testbench|Linux command line;Git branch और commit;Makefile से simulation;Self-checking testbench;Corner cases की सूची|जनवरी का सबूत: FIFO repo और README`],
 ['फ़रवरी','SystemVerilog','FIFO का class-based testbench; DV या PD का फैसला',`
2027-02-01|SV की भाषा|logic, enum और struct;Array, queue और associative array;always_ff और always_comb;Interface और modport;Clocking block|FIFO testbench में interface लगाना
2027-02-08|Class और OOP|Class और object;Inheritance;Polymorphism और virtual;Shallow और deep copy;Virtual interface|Transaction class लिखना
2027-02-15|Randomization|rand और randc;Constraints;Distribution और implication;Inline constraints;Constraint debugging|FIFO के लिए random stimulus
2027-02-22|Threads और PD का स्वाद|fork और join के रूप;Mailbox;Semaphore और event;Driver, monitor और scoreboard;PD flow का परिचय|OpenROAD चलाना; 28 फ़रवरी को DV या PD का फैसला`],
 ['मार्च','Assertions और coverage','Project 1 पूरा; एक पेज का resume',`
2027-03-01|Assertions (SVA)|Immediate और concurrent;Implication;Delay और repetition;$rose, $past, $stable;Assertion bind करना|FIFO overflow और underflow assertions
2027-03-08|Functional coverage|Covergroup और coverpoint;Bins;Cross coverage;Code coverage;Coverage hole पढ़ना|FIFO का coverage model
2027-03-15|Verification plan|Spec से features निकालना;Test plan लिखना;Directed और random का संतुलन;Bug report लिखना;Debug की विधि|जानबूझकर डाले 5 bugs पकड़ना
2027-03-22|Project 1 पूरा|Regression चलाना;Coverage closure;README और diagrams;Project को 5 मिनट में समझाना;Resume का ढाँचा|31 मार्च की जाँच: project 1 और resume`],
 ['अप्रैल','UVM की बुनियाद','Summer internship के आवेदन; 2 mock interviews',`
2027-03-29|UVM क्यों|UVM testbench का नक्शा;uvm_object और uvm_component;Factory;Phases;Reporting|पहला UVM hello test
2027-04-05|UVM का जोड़|config_db;TLM ports;Analysis port;Objections;Transaction और field methods|Internship की सूची और आवेदन
2027-04-12|Interview: digital|FSM सवाल;Setup और hold सवाल;CDC सवाल;FIFO depth सवाल;CMOS inverter और sizing|Mock interview 1
2027-04-19|Interview: SystemVerilog|Race condition;Constraint puzzles;Assertion लिखना;Coverage सवाल;Block को verify कैसे करोगे|Mock interview 2 और बाकी आवेदन
2027-04-26|CMOS और कमज़ोर विषय|Power: static और dynamic;Latch-up;Logical effort;गलत हुए सवाल;UVM revision|आवेदनों का follow-up`],
 ['मई','परीक्षा और UVM agent','एक चलता हुआ छोटा UVM testbench',`
2027-05-03|Semester परीक्षा: हल्का हफ्ता|रोज़ 20 मिनट revision|सिर्फ परीक्षा की तैयारी
2027-05-10|Semester परीक्षा: हल्का हफ्ता|रोज़ 20 मिनट revision|सिर्फ परीक्षा की तैयारी
2027-05-17|UVM agent|Sequence item;Sequencer;Driver handshake;Monitor;Agent: active और passive|FIFO का UVM agent
2027-05-24|Sequence और scoreboard|Sequence;Virtual sequence;Scoreboard;Environment;Test और regression|मई का सबूत: छोटा UVM testbench`],
 ['जून','Internship और placement तैयारी','अंतिम resume; 2 mock interviews',`
2027-05-31|C और aptitude 1|C pointers;Bit manipulation;Arrays और strings;Quant aptitude;Logical reasoning|C के 10 सवाल
2027-06-07|C और aptitude 2|Structures और memory;volatile और static;Linked list;Time और work;Puzzles|Mock interview 3; 15 जून की जाँच
2027-06-14|Placement resume|Project की कहानी;Resume की हर line पर सवाल;HR सवाल;Digital revision;SV revision|अंतिम resume और mock interview 4
2027-06-21|UVM revision|Factory और config_db;Sequence handshake;Scoreboard की रचना;Coverage;Timed test|कंपनियों की सूची के हिसाब से तैयारी`],
 ['जुलाई','APB और UVM environment','Project 2 का पहला चलता test',`
2027-06-28|APB protocol|APB signals;Setup और access phase;Wait states;Error response;APB waveform पढ़ना|APB slave का spec
2027-07-05|APB RTL|Register map;Slave FSM;Read path;Write path;Protocol assertions|APB peripheral का RTL
2027-07-12|APB agent|APB transaction;Driver;Monitor;Sequences;Agent config|APB agent चलाना
2027-07-19|UVM environment|Env की रचना;Scoreboard;Predictor;Coverage collector;Base test|जुलाई का सबूत: पहला चलता test`],
 ['अगस्त','Coverage closure और RAL','Project 2 पूरा, bug log के साथ',`
2027-07-26|Verification plan|Features की सूची;Error tests;Random tests;Reset tests;Bug log|Test plan का review
2027-08-02|Register model (RAL)|RAL क्यों;Register block;Adapter;Predictor;Built-in register tests|RAL को APB से जोड़ना
2027-08-09|Coverage closure 1|Report पढ़ना;Holes की वजह;Constraints बदलना;Exclusion और उसका कारण;Cross coverage|Regression और coverage
2027-08-16|Coverage closure 2|Bug injection;Regression triage;Seeds;Documentation;Interview में समझाना|Coverage report
2027-08-23|Project 2 पूरा|Code review;Assertions review;README;10 मिनट की प्रस्तुति;गलतियों की सूची|31 अगस्त की जाँच: coverage report`],
 ['सितंबर','Python और computer architecture','एक command से पूरा regression और report',`
2027-08-30|Python 1|Files और regex;Subprocess;Log parsing;Command line options;Tests|Simulation log parser
2027-09-06|Python 2|Seeds चलाना;Parallel jobs;Pass/fail report;Coverage जोड़ना;Error handling|Regression script
2027-09-13|Architecture 1|ISA और datapath;Pipeline;Hazards;Forwarding;Branch prediction|Pipeline के numericals
2027-09-20|Architecture 2|Cache mapping;Hit rate और AMAT;Write policies;Virtual memory;Coherence|सितंबर का सबूत: एक command का regression`],
 ['अक्टूबर','Async FIFO, CDC और AXI','Project 3; off-campus आवेदन',`
2027-09-27|Async FIFO 1|Gray code;Gray pointers;Pointer synchronizer;Full की शर्त;Empty की शर्त|Async FIFO का RTL
2027-10-04|Async FIFO 2|अलग clock ratios;Reset crossing;CDC assertions;Depth की गणना;Random clock tests|Project 3 का testbench
2027-10-11|AXI की बुनियाद|पाँच channels;Valid और ready;Bursts;IDs और ordering;AXI-Lite|AXI waveform पढ़ना
2027-10-18|Project 3 पूरा|Coverage;Bug log;README;कारण समझाना;Resume update|Project 3 GitHub पर
2027-10-25|Off-campus आवेदन|Job description पढ़ना;Resume को ढालना;Referral message;Online test अभ्यास;SV revision|आवेदन भेजना`],
 ['नवंबर','कमज़ोर विषयों का revision','Winter internship के आवेदन; 3 mock interviews',`
2027-11-01|Digital revision|FSM;Timing;CDC;FIFO;CMOS|Mock interview 5
2027-11-08|SystemVerilog revision|OOP;Constraints;Threads;Assertions;Coverage|Winter internship के आवेदन
2027-11-15|UVM revision|Phases;Factory;Sequences;Scoreboard;RAL|Mock interview 6
2027-11-22|पूरा revision|Project 1;Project 2;Project 3;Protocols;Architecture|Mock interview 7`],
 ['दिसंबर','Interviews','हर पूछे गए सवाल का लिखित जवाब',`
2027-11-29|Interview सप्ताह 1|Digital सवाल;SV सवाल;UVM सवाल;Debug सवाल;HR सवाल|पूछे गए सवालों के जवाब
2027-12-06|Interview सप्ताह 2|कमज़ोर विषय;Timed coding;Project सवाल;Aptitude;C|पूछे गए सवालों के जवाब
2027-12-13|Interview सप्ताह 3|कमज़ोर विषय;Timed coding;Project सवाल;Aptitude;C|पूछे गए सवालों के जवाब
2027-12-20|Interview सप्ताह 4|कमज़ोर विषय;Verification plan सवाल;Waveform debug;CMOS;Puzzles|साल की समीक्षा
2027-12-27|आगे का रास्ता|Offers की तुलना;बची कमियाँ;Internship की तैयारी|अगले साल की योजना`]
];
