import type {CodeLineNote, ExerciseItem, UnderstandingQuestion} from '../types/academy';

export const FIRST_PROGRAM_CODE = `public class Awakening {
    public static void main(String[] args) {
        int energyLevel = 100;
        String student = "Future Engineer";
        System.out.println("Welcome, " + student);
        System.out.println("Energy: " + energyLevel + "%");
    }
}`;

export const FIRST_PROGRAM_LINES: CodeLineNote[] = [
  {
    lineNumber: 1,
    code: 'public class Awakening {',
    role: 'Declares a blueprint (class) named Awakening. In Java, executable code must live inside a class, and the public class name must match the filename Awakening.java.',
    compileTime: 'javac checks naming rule (Awakening.java) and opens a class symbol table entry.',
    runtime: 'JVM ClassLoader reads Awakening.class into Metaspace / Method Area.',
  },
  {
    lineNumber: 2,
    code: '    public static void main(String[] args) {',
    role: 'The official front door (entry point) where the JVM starts running your program. public lets JVM call it; static means no object is needed first; void means it returns no value; args holds command-line text.',
    compileTime: 'Verifies exact signature: public static void main(String[] args).',
    runtime: 'JVM creates the very first Stack Frame on the Main Thread for main().',
  },
  {
    lineNumber: 3,
    code: '        int energyLevel = 100;',
    role: 'Reserves a 32-bit integer box named energyLevel inside main’s Stack frame and stores the exact number 100.',
    compileTime: 'Type-checks that 100 fits inside a signed 32-bit int (-2,147,483,648 to 2,147,483,647).',
    runtime: 'Bytecode bipush 100; istore_1 writes raw bits 000...01100100 directly in the stack slot.',
  },
  {
    lineNumber: 4,
    code: '        String student = "Future Engineer";',
    role: 'Creates a String reference variable named student on the Stack pointing to the text object "Future Engineer" stored in the String Pool (inside the Heap).',
    compileTime: 'Records literal "Future Engineer" in the class constant pool.',
    runtime: 'ldc loads the object reference address (e.g., 0xA4F0) into local slot 2 on the Stack.',
  },
  {
    lineNumber: 5,
    code: '        System.out.println("Welcome, " + student);',
    role: 'Uses Java’s built-in System.out output stream to join text and print it to the terminal followed by a new line.',
    compileTime: 'Checks that System.out exists (PrintStream) and resolves println(String).',
    runtime: 'Builds combined String on the Heap, invokes PrintStream.println(), flushes bytes to console.',
  },
  {
    lineNumber: 6,
    code: '        System.out.println("Energy: " + energyLevel + "%");',
    role: 'Converts the primitive int 100 into text "100", concatenates "Energy: 100%", and prints it.',
    compileTime: 'Generates String concatenation recipe (invokedynamic makeConcatWithConstants in modern Java).',
    runtime: 'Reads 100 from stack slot 1, formats digits, writes "Energy: 100%" to stdout.',
  },
  {
    lineNumber: 7,
    code: '    }',
    role: 'Closes the main method block.',
    compileTime: 'Matches opening brace of main.',
    runtime: 'Executes return bytecode, pops main() Stack Frame, terminates thread if no non-daemon threads remain.',
  },
  {
    lineNumber: 8,
    code: '}',
    role: 'Closes the Awakening class block.',
    compileTime: 'Writes complete Awakening.class bytecode file if zero errors were found.',
    runtime: 'JVM cleans up and exits with status code 0.',
  },
];

export const MODULE_1_EXERCISES: ExerciseItem[] = [
  {
    id: 'ex-m1-b1',
    difficulty: 'Beginner',
    title: 'Algorithm in Plain English',
    focusConcept: 'Decomposition & Step Clarity',
    prompt: 'Write an exact, unambiguous step-by-step algorithm (in plain English, no code) for making a cup of tea so strict that a literal-minded robot cannot misinterpret a single step.',
    starterCode: `// Describe every step as if a robot has zero common sense:\n// 1. Check if ...\n// 2. If not, ...\n`,
    hints: [
      'A computer never assumes water is in the kettle or that the stove is off.',
      'Include at least one decision check (IF/ELSE) and one repeating condition (WAIT UNTIL).',
      'End with a verifiable final state: when is the task officially complete?',
    ],
  },
  {
    id: 'ex-m1-b2',
    difficulty: 'Beginner',
    title: 'Spot the Compile-Time vs Runtime Bug',
    focusConcept: 'Execution Phases',
    prompt: 'For these three mistakes, explain whether each fails at Compile Time or Runtime, and why: (A) Missing semicolon after println, (B) Dividing an int by 0, (C) Spelling "pubic class Test".',
    starterCode: `// A) Missing semicolon -> ...\n// B) Dividing by 0 -> ...\n// C) "pubic class Test" -> ...\n`,
    hints: [
      'Ask yourself: can javac detect this simply by reading grammar rules before running a single line?',
      'Syntax spelling errors stop javac from ever creating a .class file.',
      'Values like divisors can come from user input, so division by zero is only known while running.',
    ],
  },
  {
    id: 'ex-m1-b3',
    difficulty: 'Beginner',
    title: 'Personal Introduction Card',
    focusConcept: 'Output & Variables',
    prompt: 'Write a Java program that stores your name, current goal, and day number in variables, then prints a neat 3-line introduction card to the console.',
    starterCode: `public class IntroCard {\n    public static void main(String[] args) {\n        // Declare String and int variables here\n    }\n}`,
    hints: [
      'Use String for text inside double quotes and int for whole numbers.',
      'Combine labels and variables using the + operator inside System.out.println(...).',
      'Double-check every statement ends with a semicolon ;',
    ],
  },
  {
    id: 'ex-m1-i1',
    difficulty: 'Intermediate',
    title: 'Translate a Human Recipe to Stack Steps',
    focusConcept: 'Memory Model Intuition',
    prompt: 'Given int a = 5; int b = 12; int temp = a; a = b; b = temp; — trace the exact values inside the Stack frame after EACH line runs and explain why temp is needed.',
    starterCode: `// Line 1 (int a = 5):    a=?, b=?, temp=?\n// Line 2 (int b = 12):   a=?, b=?, temp=?\n// Line 3 (int temp = a): a=?, b=?, temp=?\n// Line 4 (a = b):        a=?, b=?, temp=?\n// Line 5 (b = temp):     a=?, b=?, temp=?\n`,
    hints: [
      'Think of variables as whiteboards: writing a new number erases the old number forever.',
      'Without temp, doing a = b overwrites 5 with 12, leaving no copy of 5.',
      'Notice the final swapped result: a holds 12 and b holds 5.',
    ],
  },
  {
    id: 'ex-m1-i2',
    difficulty: 'Intermediate',
    title: 'Primitive Box vs String Reference Sketch',
    focusConcept: 'Stack vs Heap',
    prompt: 'Explain the memory difference between `int x = 10; int y = x; y = 20;` and `String s1 = "Gojo"; String s2 = s1;`. What happens to x and s1?',
    starterCode: `// Explain what is copied for primitives vs references:\n// Does changing y affect x? Why?\n// Does s2 hold characters or an address?\n`,
    hints: [
      'Primitive variables store the actual value bits directly inside their Stack slot.',
      'Reference variables store a memory address pointing to an object in the Heap.',
      'In Java, assignment (=) always copies the contents of the variable slot — value for primitives, address for references.',
    ],
  },
  {
    id: 'ex-m1-i3',
    difficulty: 'Intermediate',
    title: 'Compile & Run Pipeline Walkthrough',
    focusConcept: 'JDK / JRE / JVM',
    prompt: 'Imagine you compiled Awakening.java on Windows and sent Awakening.class to a friend using macOS. Explain step-by-step why it still runs and which software component your friend needs.',
    starterCode: `// What file do you send?\n// What does your friend need installed?\n// Why didn't your friend need javac?\n`,
    hints: [
      'Your friend runs bytecode (.class), not raw .java source code.',
      'Different operating systems need their own JVM build, even though the bytecode stays identical.',
      'That is the exact meaning of "Write Once, Run Anywhere."',
    ],
  },
  {
    id: 'ex-m1-a1',
    difficulty: 'Advanced',
    title: 'Design a Mini Instruction Set',
    focusConcept: 'How CPUs Execute Instructions',
    prompt: 'Design a tiny 4-instruction CPU language (LOAD, ADD, STORE, PRINT) and write a sequence of instructions that computes (4 + 7) + 9 and prints the result.',
    starterCode: `// Define your 2 registers R1, R2 and memory slot M0\n// Write the instruction sequence step by step\n`,
    hints: [
      'LOAD puts a number into a register (like R1).',
      'ADD combines two registers and stores the result into a register.',
      'Use STORE to save the intermediate sum, then LOAD the third value and ADD again.',
    ],
  },
  {
    id: 'ex-m1-a2',
    difficulty: 'Advanced',
    title: 'Interpreter vs Compiler vs Hybrid JIT',
    focusConcept: 'JVM Performance Architecture',
    prompt: 'Compare pure compilation (C++), pure interpretation, and Java’s hybrid bytecode + JIT execution. Give one real trade-off for each approach in terms of startup speed, peak speed, and portability.',
    starterCode: `// Pure Compiled:\n// Pure Interpreted:\n// Java (Bytecode + JIT):\n`,
    hints: [
      'Compiled binaries skip translation at runtime so they start fast, but are locked to one CPU/OS.',
      'Interpreters run anywhere immediately but translate the same loop line repeatedly.',
      'HotSpot JVM profiles frequently executed "hot" bytecode and compiles it into native machine code at runtime.',
    ],
  },
  {
    id: 'ex-m1-p1',
    difficulty: 'Practical Challenge',
    title: 'Zero-Bug Receipt Printer',
    focusConcept: 'Structured Output & Arithmetic',
    prompt: 'Write a Java program that stores an item name, unit price (double), quantity (int), and prints a clean aligned receipt with subtotal, 8% tax, and final total.',
    starterCode: `public class Receipt {\n    public static void main(String[] args) {\n        String item = "Limitless Espresso";\n        double price = 4.50;\n        int qty = 3;\n        // Calculate subtotal, tax, and total, then print\n    }\n}`,
    hints: [
      'Multiply price * qty for subtotal.',
      'Tax is subtotal * 0.08; total is subtotal + tax.',
      'Bonus precision: try System.out.printf("Total: $%.2f%n", total); for clean two-decimal formatting.',
    ],
  },
  {
    id: 'ex-m1-l1',
    difficulty: 'Logic Challenge',
    title: 'The Blindfolded River Crossing',
    focusConcept: 'Algorithmic State Modeling',
    prompt: 'You have 3 states: Farmer, Wolf, Goat, and Cabbage all on the Left bank. The boat holds only Farmer + 1 item. Wolf eats Goat if left alone; Goat eats Cabbage if left alone. Write the exact shortest valid crossing sequence and prove no invalid state occurs.',
    starterCode: `// Start: Left = {F, W, G, C} | Right = {}\n// Step 1: ...\n`,
    hints: [
      'Look at the very first move: only ONE item can be taken without causing something to be eaten.',
      'You are allowed to bring an item BACK from the right bank if needed!',
      'The optimal solution takes 7 one-way boat trips.',
    ],
  },
];

export const MODULE_1_UNDERSTANDING_CHECKS: UnderstandingQuestion[] = [
  {
    id: 'uc-1',
    question: 'What is the fundamental reason programmers write Java instead of pure binary (0s and 1s)?',
    options: [
      'CPUs actually cannot understand binary anymore.',
      'Human-readable languages let us express logic safely while tools translate it down to machine instructions.',
      'Binary only works for numbers and cannot represent text.',
    ],
    correctIndex: 1,
    explanation: 'CPUs still speak ONLY binary electrical pulses (0s and 1s). High-level languages exist purely for human clarity, safety, and maintainability; compilers and JVMs handle the translation.',
    gojoPraise: 'Sharp eyes! You nailed the core reason every programming language exists.',
    gojoHint: 'Remember: at the hardware level, electricity is still just ON (1) and OFF (0). Who needs human-readable words — the silicon chip or us?',
  },
  {
    id: 'uc-2',
    question: 'What file does the Java compiler (`javac`) generate when you compile `Awakening.java`?',
    options: [
      'Awakening.exe (tied strictly to Windows CPUs)',
      'Awakening.class (platform-independent bytecode for the JVM)',
      'Awakening.txt (plain English instructions)',
    ],
    correctIndex: 1,
    explanation: 'javac translates human source code into compact, platform-neutral bytecode saved inside Awakening.class. That bytecode runs inside ANY operating system’s JVM.',
    gojoPraise: 'Flawless. That single .class file is the entire secret behind Write Once, Run Anywhere.',
    gojoHint: 'Java doesn’t compile straight to Windows .exe — it compiles to a middle language meant for the Java Virtual Machine.',
  },
  {
    id: 'uc-3',
    question: 'In `int energyLevel = 100; String student = "Future Engineer";`, where does each piece live during execution?',
    options: [
      'Both live strictly on the hard drive forever.',
      '100 sits directly inside main()’s Stack slot; "Future Engineer" lives on the Heap/String Pool while student holds its address on the Stack.',
      'Both raw values are copied identically into the CPU cache permanently.',
    ],
    correctIndex: 1,
    explanation: 'Primitive variables store raw values right inside their Stack frame slot. Reference variables hold a compact memory address on the Stack that points to the real object on the Heap.',
    gojoPraise: 'Six Eyes confirmed! Most beginners take weeks to truly picture Stack vs Heap — you just locked it in.',
    gojoHint: 'Compare a sticky note holding a real number (primitive) versus a sticky note holding a locker address (reference).',
  },
];

export const LESSON_TOPICS_META = [
  {
    id: 'm1-t1',
    moduleLabel: 'Module 01 · Topic 01',
    title: 'What Is Programming?',
    subtitle: 'Starting from absolute zero: how thoughts become electricity, bytecode, memory, and working Java programs.',
  },
  {
    id: 'm1-t3',
    moduleLabel: 'Module 01 · Topic 03',
    title: 'JDK, JRE & JVM',
    subtitle: 'Understand the exact three-layer Russian doll that compiles, links, and executes every Java application.',
  },
];
