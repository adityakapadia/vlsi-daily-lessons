// English text for course.js: same months, weeks and lesson counts, without the dates.
const MONTHS_EN = [
 ['January','Digital and RTL foundations','Sync FIFO RTL and a self-checking testbench on GitHub',`
From FSM to timing|FSM RTL and reset;Setup and hold;Metastability and the 2-FF synchronizer;Sync FIFO pointers;Full and empty|First FIFO RTL and test; email the department; GitHub and EDA Playground accounts
Timing in depth|Calculating setup slack;Hold violations and how to fix them;Clock skew and jitter;Finding the maximum frequency;Clock dividers and glitches|10 timing numericals against the clock
CDC and reset|Understanding MTBF;Pulse synchronizer;Handshake crossing;The multi-bit CDC mistake;Reset synchronizer|Simulate slow-to-fast and fast-to-slow pulses
Synthesizable Verilog|Blocking and nonblocking;When a latch appears;Counters and shift registers;Arbiters: fixed and round robin;Parameterized RTL|Make the FIFO parameterized
Linux, Git and testbenches|Linux command line;Git branches and commits;Simulation from a Makefile;Self-checking testbench;Listing corner cases|January proof: FIFO repo and README`],
 ['February','SystemVerilog','A class-based FIFO testbench; the DV or PD decision',`
The SV language|logic, enum and struct;Array, queue and associative array;always_ff and always_comb;Interface and modport;Clocking block|Add an interface to the FIFO testbench
Classes and OOP|Classes and objects;Inheritance;Polymorphism and virtual;Shallow and deep copy;Virtual interface|Write a transaction class
Randomization|rand and randc;Constraints;Distribution and implication;Inline constraints;Constraint debugging|Random stimulus for the FIFO
Threads and a taste of PD|Forms of fork and join;Mailbox;Semaphore and event;Driver, monitor and scoreboard;Introduction to the PD flow|Run OpenROAD; decide DV or PD on 28 February`],
 ['March','Assertions and coverage','Project 1 complete; a one-page resume',`
Assertions (SVA)|Immediate and concurrent;Implication;Delay and repetition;$rose, $past, $stable;Binding assertions|FIFO overflow and underflow assertions
Functional coverage|Covergroup and coverpoint;Bins;Cross coverage;Code coverage;Reading coverage holes|Coverage model for the FIFO
Verification plan|Pulling features out of a spec;Writing a test plan;Balancing directed and random;Writing a bug report;A method for debug|Catch 5 bugs planted on purpose
Finish project 1|Running regressions;Coverage closure;README and diagrams;Explaining the project in 5 minutes;Resume structure|31 March check: project 1 and resume`],
 ['April','UVM basics','Summer internship applications; 2 mock interviews',`
Why UVM|Map of a UVM testbench;uvm_object and uvm_component;Factory;Phases;Reporting|First UVM hello test
Connecting UVM|config_db;TLM ports;Analysis port;Objections;Transactions and field methods|Internship list and applications
Interview: digital|FSM questions;Setup and hold questions;CDC questions;FIFO depth questions;CMOS inverter and sizing|Mock interview 1
Interview: SystemVerilog|Race conditions;Constraint puzzles;Writing assertions;Coverage questions;How would you verify this block?|Mock interview 2 and remaining applications
CMOS and weak topics|Power: static and dynamic;Latch-up;Logical effort;Questions you got wrong;UVM revision|Follow up on applications`],
 ['May','Exams and a UVM agent','A small working UVM testbench',`
Semester exams: light week|20 minutes of revision a day|Exam preparation only
Semester exams: light week|20 minutes of revision a day|Exam preparation only
UVM agent|Sequence item;Sequencer;Driver handshake;Monitor;Agent: active and passive|UVM agent for the FIFO
Sequences and scoreboard|Sequence;Virtual sequence;Scoreboard;Environment;Test and regression|May proof: a small UVM testbench`],
 ['June','Internship and placement preparation','Final resume; 2 mock interviews',`
C and aptitude 1|C pointers;Bit manipulation;Arrays and strings;Quant aptitude;Logical reasoning|10 C problems
C and aptitude 2|Structures and memory;volatile and static;Linked list;Time and work;Puzzles|Mock interview 3; 15 June check
Placement resume|Telling the project story;Questions on every resume line;HR questions;Digital revision;SV revision|Final resume and mock interview 4
UVM revision|Factory and config_db;Sequence handshake;Scoreboard structure;Coverage;Timed test|Prepare for each company on your list`],
 ['July','APB and a UVM environment','First running test of project 2',`
APB protocol|APB signals;Setup and access phases;Wait states;Error response;Reading APB waveforms|APB slave spec
APB RTL|Register map;Slave FSM;Read path;Write path;Protocol assertions|APB peripheral RTL
APB agent|APB transaction;Driver;Monitor;Sequences;Agent config|Run the APB agent
UVM environment|Environment structure;Scoreboard;Predictor;Coverage collector;Base test|July proof: first running test`],
 ['August','Coverage closure and RAL','Project 2 complete, with a bug log',`
Verification plan|Feature list;Error tests;Random tests;Reset tests;Bug log|Test plan review
Register model (RAL)|Why RAL;Register block;Adapter;Predictor;Built-in register tests|Connect RAL to APB
Coverage closure 1|Reading reports;Why holes remain;Changing constraints;Exclusions and their reasons;Cross coverage|Regression and coverage
Coverage closure 2|Bug injection;Regression triage;Seeds;Documentation;Explaining it in an interview|Coverage report
Finish project 2|Code review;Assertions review;README;10-minute presentation;List of mistakes|31 August check: coverage report`],
 ['September','Python and computer architecture','A full regression and report from one command',`
Python 1|Files and regex;Subprocess;Log parsing;Command line options;Tests|Simulation log parser
Python 2|Running seeds;Parallel jobs;Pass/fail report;Merging coverage;Error handling|Regression script
Architecture 1|ISA and datapath;Pipeline;Hazards;Forwarding;Branch prediction|Pipeline numericals
Architecture 2|Cache mapping;Hit rate and AMAT;Write policies;Virtual memory;Coherence|September proof: one-command regression`],
 ['October','Async FIFO, CDC and AXI','Project 3; off-campus applications',`
Async FIFO 1|Gray code;Gray pointers;Pointer synchronizer;The full condition;The empty condition|Async FIFO RTL
Async FIFO 2|Different clock ratios;Reset crossing;CDC assertions;Calculating depth;Random clock tests|Project 3 testbench
AXI basics|The five channels;Valid and ready;Bursts;IDs and ordering;AXI-Lite|Reading AXI waveforms
Finish project 3|Coverage;Bug log;README;Explaining your choices;Resume update|Project 3 on GitHub
Off-campus applications|Reading a job description;Tailoring the resume;Referral messages;Online test practice;SV revision|Send applications`],
 ['November','Revising weak topics','Winter internship applications; 3 mock interviews',`
Digital revision|FSM;Timing;CDC;FIFO;CMOS|Mock interview 5
SystemVerilog revision|OOP;Constraints;Threads;Assertions;Coverage|Winter internship applications
UVM revision|Phases;Factory;Sequences;Scoreboard;RAL|Mock interview 6
Full revision|Project 1;Project 2;Project 3;Protocols;Architecture|Mock interview 7`],
 ['December','Interviews','A written answer to every question you were asked',`
Interview week 1|Digital questions;SV questions;UVM questions;Debug questions;HR questions|Write up the questions you were asked
Interview week 2|Weak topics;Timed coding;Project questions;Aptitude;C|Write up the questions you were asked
Interview week 3|Weak topics;Timed coding;Project questions;Aptitude;C|Write up the questions you were asked
Interview week 4|Weak topics;Verification plan questions;Waveform debug;CMOS;Puzzles|Review of the year
The road ahead|Comparing offers;Remaining gaps;Preparing for the internship|Plan for next year`]
];
