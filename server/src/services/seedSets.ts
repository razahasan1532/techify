import { Question } from '../models/Question.js';
import { QuestionSet } from '../models/QuestionSet.js';

interface SeedSetDef {
  title: string;
  description: string;
  category: 'aptitude' | 'coding' | 'mixed';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationMinutes: number;
  questions: Array<{
    title: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
    marks?: number;
  }>;
}

const DEFAULT_10_SETS: SeedSetDef[] = [
  // 1. Quantitative Aptitude
  {
    title: 'Set 1: Quantitative Aptitude Mastery',
    description: 'Core arithmetic, percentages, speed-distance-time, probability, and ratios for placement screenings.',
    category: 'aptitude',
    difficulty: 'Easy',
    durationMinutes: 30,
    questions: [
      {
        title: 'A train 240 m long passes a pole in 24 seconds. How long will it take to pass a platform 650 m long?',
        options: ['65 seconds', '89 seconds', '100 seconds', '150 seconds'],
        correctOptionIndex: 1,
        explanation: 'Speed = 240/24 = 10 m/s. Total distance = 240 + 650 = 890 m. Time = 890 / 10 = 89 seconds.'
      },
      {
        title: 'If 20% of an integer is equal to 30% of another integer, what is the ratio of the first integer to the second?',
        options: ['2 : 3', '3 : 2', '4 : 5', '5 : 6'],
        correctOptionIndex: 1,
        explanation: '0.20 * A = 0.30 * B => A / B = 0.30 / 0.20 = 3 / 2.'
      },
      {
        title: 'A vendor buys lemons at 6 for $10 and sells them at 4 for $8. What is the profit percentage?',
        options: ['15%', '20%', '25%', '30%'],
        correctOptionIndex: 1,
        explanation: 'CP of 1 lemon = $10/6 = $1.67. SP of 1 lemon = $8/4 = $2.00. Profit = (2 - 1.67)/1.67 = 20%.'
      },
      {
        title: 'Two dice are rolled simultaneously. What is the probability that the sum of the numbers is 7?',
        options: ['1/6', '1/12', '5/36', '7/36'],
        correctOptionIndex: 0,
        explanation: 'Pairs giving sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) => 6 outcomes out of 36 = 1/6.'
      },
      {
        title: 'A can do a piece of work in 12 days, and B can do it in 24 days. How many days will they take working together?',
        options: ['6 days', '8 days', '10 days', '18 days'],
        correctOptionIndex: 1,
        explanation: 'Combined rate = 1/12 + 1/24 = 3/24 = 1/8. Total time = 8 days.'
      }
    ]
  },

  // 2. Logical & Analytical Reasoning
  {
    title: 'Set 2: Logical & Analytical Reasoning',
    description: 'Critical deduction, syllogisms, blood relations, and pattern identification.',
    category: 'aptitude',
    difficulty: 'Medium',
    durationMinutes: 30,
    questions: [
      {
        title: 'Point A is 10m East of Point B. Point C is 10m North of Point A. In which direction is Point B with respect to Point C?',
        options: ['North-East', 'South-West', 'North-West', 'South-East'],
        correctOptionIndex: 1,
        explanation: 'From Point C, moving to Point A is South, then to Point B is West. Hence South-West.'
      },
      {
        title: 'In a code, "PLANET" is written as "QMBOHU". How is "SYSTEM" written in that same code?',
        options: ['TZTUFN', 'TTRUFN', 'TZTTFM', 'SZTUFN'],
        correctOptionIndex: 0,
        explanation: 'Each character is shifted by +1: S->T, Y->Z, S->T, T->U, E->F, M->N.'
      },
      {
        title: 'Introducing a boy, a woman said: "His mother is the only daughter of my mother." How is the woman related to the boy?',
        options: ['Grandmother', 'Mother', 'Aunt', 'Sister'],
        correctOptionIndex: 1,
        explanation: 'The only daughter of the woman’s mother is the woman herself. Thus, she is his mother.'
      },
      {
        title: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
        options: ['95', '127', '128', '140'],
        correctOptionIndex: 1,
        explanation: 'The pattern is (2n + 1): 63 * 2 + 1 = 127.'
      },
      {
        title: 'Statements: All mangoes are golden. No golden thing is cheap. Conclusion: Mangoes are not cheap.',
        options: ['Conclusion follows', 'Conclusion does not follow', 'Partially true', 'Cannot be determined'],
        correctOptionIndex: 0,
        explanation: 'Since all mangoes are golden and nothing golden is cheap, mangoes cannot be cheap.'
      }
    ]
  },

  // 3. Data Interpretation & Verbal Ability
  {
    title: 'Set 3: Data Interpretation & Verbal Ability',
    description: 'Reading comprehension, grammatical inference, vocabulary, and charts analysis.',
    category: 'aptitude',
    difficulty: 'Easy',
    durationMinutes: 25,
    questions: [
      {
        title: 'Select the synonym for "EPHEMERAL":',
        options: ['Eternal', 'Transient / Fleeting', 'Monumental', 'Glorious'],
        correctOptionIndex: 1,
        explanation: 'Ephemeral means lasting for a very short time; transient.'
      },
      {
        title: 'Choose the correctly spelled word:',
        options: ['Accomodate', 'Accommodate', 'Acommodate', 'Acomodate'],
        correctOptionIndex: 1,
        explanation: '"Accommodate" is spelled with double c and double m.'
      },
      {
        title: 'Fill in the blank: "Neither of the candidates ______ qualified for the position."',
        options: ['are', 'is', 'were', 'have been'],
        correctOptionIndex: 1,
        explanation: '"Neither" is a singular pronoun and takes the singular verb "is".'
      },
      {
        title: 'Select the antonym for "CANDID":',
        options: ['Frank', 'Guarded / Evasive', 'Blunt', 'Honest'],
        correctOptionIndex: 1,
        explanation: 'Candid means truthful and straightforward; its opposite is evasive or guarded.'
      },
      {
        title: 'Which idiom best describes an event that happens very rarely?',
        options: ['Break the ice', 'Once in a blue moon', 'Spill the beans', 'Bite the bullet'],
        correctOptionIndex: 1,
        explanation: '"Once in a blue moon" indicates an event that occurs very infrequently.'
      }
    ]
  },

  // 4. Data Structures & Algorithms Core
  {
    title: 'Set 4: Data Structures & Algorithms Core',
    description: 'Foundational algorithmic complexities, binary trees, sorting algorithms, and hash tables.',
    category: 'coding',
    difficulty: 'Medium',
    durationMinutes: 40,
    questions: [
      {
        title: 'What is the worst-case time complexity of QuickSort?',
        options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'],
        correctOptionIndex: 2,
        explanation: 'When the chosen pivot is consistently the smallest or largest element (e.g. sorted array without random pivot), QuickSort degenerates to O(n^2).'
      },
      {
        title: 'Which data structure is primarily used to evaluate Postfix (Reverse Polish) expressions?',
        options: ['Queue', 'Stack', 'Linked List', 'Binary Tree'],
        correctOptionIndex: 1,
        explanation: 'Stacks are used to hold operands and evaluate postfix notation via LIFO ordering.'
      },
      {
        title: 'What is the maximum number of nodes in a binary tree of height H (where root is at height 1)?',
        options: ['2^H', '2^H - 1', '2^(H-1)', 'H^2'],
        correctOptionIndex: 1,
        explanation: 'A full binary tree has 2^H - 1 nodes for height H.'
      },
      {
        title: 'Which algorithm is guaranteed to find the shortest path in an unweighted graph?',
        options: ['Depth First Search (DFS)', 'Breadth First Search (BFS)', 'Dijkstra with negative edges', 'Prim’s Algorithm'],
        correctOptionIndex: 1,
        explanation: 'BFS explores nodes layer by layer, naturally guaranteeing the shortest path in unweighted graphs.'
      },
      {
        title: 'What is the average time complexity of inserting a key in a Hash Map with a good hash function?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctOptionIndex: 0,
        explanation: 'A hash table with low load factor provides amortized O(1) constant time lookups and insertions.'
      }
    ]
  },

  // 5. Python 3 & Object-Oriented Engineering
  {
    title: 'Set 5: Python 3 & OOP Engineering',
    description: 'Python syntax nuances, generators, list comprehensions, decorators, and memory model.',
    category: 'coding',
    difficulty: 'Easy',
    durationMinutes: 30,
    questions: [
      {
        title: 'What is the output of bool([]) and bool([0]) in Python?',
        options: ['True, True', 'False, False', 'False, True', 'True, False'],
        correctOptionIndex: 2,
        explanation: 'An empty list [] evaluates to False, while any non-empty list like [0] evaluates to True.'
      },
      {
        title: 'What does the `yield` keyword in a Python function create?',
        options: ['A recursive function', 'A generator iterator', 'A thread worker', 'A lambda closure'],
        correctOptionIndex: 1,
        explanation: 'The yield keyword turns a function into a generator factory, returning a generator iterator.'
      },
      {
        title: 'In Python, what is the Global Interpreter Lock (GIL)?',
        options: [
          'A security sandbox for executing bytecode',
          'A mutex that allows only one thread to execute Python bytecode at a time',
          'A database transaction lock',
          'A compiler optimization flag'
        ],
        correctOptionIndex: 1,
        explanation: 'The GIL is a mutex in CPython that prevents multiple native threads from executing Python bytecodes simultaneously.'
      },
      {
        title: 'What is the difference between `==` and `is` in Python?',
        options: [
          'They are identical',
          '`==` checks value equality, while `is` checks memory identity (id)',
          '`is` checks value equality, while `==` checks type',
          '`==` is for numbers only'
        ],
        correctOptionIndex: 1,
        explanation: '`==` compares object values, whereas `is` checks whether both operands refer to the same object in memory.'
      },
      {
        title: 'What will `[x*2 for x in range(3)]` produce?',
        options: ['[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '(0, 2, 4)'],
        correctOptionIndex: 0,
        explanation: 'range(3) is [0, 1, 2]. Multiplying by 2 gives [0, 2, 4].'
      }
    ]
  },

  // 6. Java Enterprise & Concurrency
  {
    title: 'Set 6: Java Enterprise & Concurrency',
    description: 'JVM architecture, Collections Framework, garbage collection, and thread safety.',
    category: 'coding',
    difficulty: 'Hard',
    durationMinutes: 45,
    questions: [
      {
        title: 'Which Collection in Java is synchronized and thread-safe by default?',
        options: ['ArrayList', 'HashMap', 'Vector', 'LinkedList'],
        correctOptionIndex: 2,
        explanation: 'Vector synchronizes all its public methods, making it thread-safe by default.'
      },
      {
        title: 'What does the `volatile` keyword ensure in Java multithreading?',
        options: [
          'Atomic operations on the variable',
          'Visibility: reads and writes go directly to main memory, avoiding CPU cache inconsistency',
          'Prevents garbage collection',
          'Locks the entire class'
        ],
        correctOptionIndex: 1,
        explanation: 'volatile guarantees that any thread reading the field will see the most recently written value from main memory.'
      },
      {
        title: 'Can an interface in Java 8+ contain implemented methods?',
        options: [
          'No, interfaces can only declare abstract methods',
          'Yes, using `default` or `static` methods',
          'Yes, only if the interface is marked @FunctionalInterface',
          'Only in package-private interfaces'
        ],
        correctOptionIndex: 1,
        explanation: 'Java 8 introduced default and static methods in interfaces with concrete bodies.'
      },
      {
        title: 'What is the purpose of the Java String Pool?',
        options: [
          'To collect unused strings for garbage collection',
          'To optimize memory usage by reusing identical string literals in the Heap',
          'To enforce ASCII character encoding',
          'To speed up regular expressions'
        ],
        correctOptionIndex: 1,
        explanation: 'The String Constant Pool stores unique string literals so multiple references share the same instance.'
      },
      {
        title: 'What will happen if you attempt to add `null` as a key in a Java `TreeMap` (with natural ordering)?',
        options: [
          'It is placed at index 0',
          'NullPointerException is thrown',
          'It replaces the root node',
          'It compiles with a warning'
        ],
        correctOptionIndex: 1,
        explanation: 'TreeMap requires keys to implement Comparable to sort them. Comparing with null throws NullPointerException.'
      }
    ]
  },

  // 7. C & C++ Systems Programming
  {
    title: 'Set 7: C & C++ Systems Programming',
    description: 'Pointers, dynamic heap management, references, RAII, and memory safety.',
    category: 'coding',
    difficulty: 'Medium',
    durationMinutes: 40,
    questions: [
      {
        title: 'What happens when you `delete[]` a pointer allocated with `new` (single object) in C++?',
        options: [
          'Clean memory deallocation',
          'Undefined Behavior',
          'Memory leak only',
          'Compilation error'
        ],
        correctOptionIndex: 1,
        explanation: 'Mixing new with delete[] or new[] with delete causes Undefined Behavior in C++.'
      },
      {
        title: 'What is a dangling pointer in C?',
        options: [
          'A pointer that has not been initialized',
          'A pointer that points to a memory location that has been freed/deallocated',
          'A pointer to NULL',
          'A pointer to a function'
        ],
        correctOptionIndex: 1,
        explanation: 'A dangling pointer still holds the address of memory that has already been deallocated.'
      },
      {
        title: 'In C++, what does the `virtual` keyword in a base class destructor ensure?',
        options: [
          'Inline destruction of fields',
          'Proper polymorphic deletion so the derived class destructor is called when deleting via base pointer',
          'Prevents multiple inheritance',
          'Speeds up program termination'
        ],
        correctOptionIndex: 1,
        explanation: 'A virtual destructor ensures that deleting a derived object via a base pointer executes the derived destructor first.'
      },
      {
        title: 'What is the output of `sizeof(char)` according to the C standard?',
        options: ['Always 1', 'Depends on architecture (1 or 2)', '4 bytes on 32-bit', '8 bytes on 64-bit'],
        correctOptionIndex: 0,
        explanation: 'The C specification defines sizeof(char) to be strictly 1 byte.'
      },
      {
        title: 'Which container in the C++ Standard Template Library (STL) provides contiguous memory storage?',
        options: ['std::list', 'std::vector', 'std::map', 'std::set'],
        correctOptionIndex: 1,
        explanation: 'std::vector guarantees elements are stored contiguously in memory, supporting pointer arithmetic and O(1) indexing.'
      }
    ]
  },

  // 8. Modern JavaScript & Web Architecture
  {
    title: 'Set 8: Modern JavaScript & Web Architecture',
    description: 'Event Loop, Microtasks, Closures, Prototypal Inheritance, and DOM execution.',
    category: 'coding',
    difficulty: 'Easy',
    durationMinutes: 30,
    questions: [
      {
        title: 'What is the order of console output: console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); console.log("D");',
        options: ['A, B, C, D', 'A, D, C, B', 'A, D, B, C', 'A, C, D, B'],
        correctOptionIndex: 1,
        explanation: 'Synchronous code runs first (A, D). Microtasks queue (Promise C) drains before the macrotask queue (setTimeout B).'
      },
      {
        title: 'What is a closure in JavaScript?',
        options: [
          'A method to close browser tabs',
          'A function bundled together with its surrounding lexical environment',
          'An end-of-file terminator',
          'A private class modifier'
        ],
        correctOptionIndex: 1,
        explanation: 'A closure gives an inner function access to its outer function scope even after the outer function has returned.'
      },
      {
        title: 'What is the result of `typeof NaN` in JavaScript?',
        options: ['"nan"', '"undefined"', '"number"', '"object"'],
        correctOptionIndex: 2,
        explanation: 'In JavaScript (IEEE 754 floating point standard), NaN is classified under the "number" primitive type.'
      },
      {
        title: 'What is the difference between `null` and `undefined`?',
        options: [
          'They are identical in every way',
          '`undefined` means a variable has been declared but not assigned; `null` is an explicit assignment of no value',
          '`null` is a primitive, `undefined` is an object',
          '`undefined` is for numbers only'
        ],
        correctOptionIndex: 1,
        explanation: 'undefined indicates lack of assignment; null is an intentional assignment representing emptiness.'
      },
      {
        title: 'What does `Object.freeze()` do to a JavaScript object?',
        options: [
          'Prevents new properties from being added and existing properties from being modified or removed (shallow)',
          'Deeply encrypts the object properties',
          'Converts the object to JSON',
          'Disables prototype inheritance'
        ],
        correctOptionIndex: 0,
        explanation: 'Object.freeze() makes an object shallowly immutable: properties cannot be added, removed, or modified.'
      }
    ]
  },

  // 9. Full Stack Engineering Mixed Assessment
  {
    title: 'Set 9: Full Stack Engineering Mixed Assessment',
    description: 'Comprehensive assessment containing both Quantitative Reasoning and Web & Database MCQs.',
    category: 'mixed',
    difficulty: 'Medium',
    durationMinutes: 45,
    questions: [
      {
        title: '[Aptitude] If pipe A fills a tank in 6 hours and pipe B empties it in 8 hours, how long will it take to fill the tank if both are open?',
        options: ['14 hours', '24 hours', '48 hours', '12 hours'],
        correctOptionIndex: 1,
        explanation: 'Net rate = 1/6 - 1/8 = 1/24. Thus it takes 24 hours to fill.'
      },
      {
        title: '[Aptitude] In a class of 60 students, 40% are girls. How many boys are in the class?',
        options: ['24', '36', '40', '48'],
        correctOptionIndex: 1,
        explanation: '60% of 60 = 0.60 * 60 = 36 boys.'
      },
      {
        title: '[Coding] In RESTful API design, which HTTP method is considered idempotent?',
        options: ['POST', 'PUT', 'PATCH (when appending)', 'CONNECT'],
        correctOptionIndex: 1,
        explanation: 'PUT is idempotent: making multiple identical PUT requests produces the exact same server resource state.'
      },
      {
        title: '[Coding] What is the primary benefit of Database Indexing (e.g. B-Trees)?',
        options: [
          'Compresses the table size',
          'Accelerates SELECT query lookups at the expense of slightly slower INSERT/UPDATE writes',
          'Encrypts sensitive columns automatically',
          'Enforces foreign key relationships'
        ],
        correctOptionIndex: 1,
        explanation: 'Indexes create search structures that speed up query retrieval but require index maintenance during writes.'
      },
      {
        title: '[Coding] In modern React (18/19), what is the purpose of `useMemo`?',
        options: [
          'To trigger side-effects after paint',
          'To cache the result of a calculation between re-renders',
          'To connect directly to MongoDB',
          'To navigate between pages'
        ],
        correctOptionIndex: 1,
        explanation: 'useMemo caches the result of an expensive calculation until one of its dependencies changes.'
      }
    ]
  },

  // 10. FAANG Grand Challenge Mixed Set
  {
    title: 'Set 10: FAANG Grand Challenge Mixed Set',
    description: 'High-difficulty blend of advanced analytical reasoning, systems architecture, and algorithmic design.',
    category: 'mixed',
    difficulty: 'Hard',
    durationMinutes: 60,
    questions: [
      {
        title: '[Aptitude] Five people (A, B, C, D, E) sit in a row. A is to the immediate left of B. C is between B and D. Who sits at the extreme right?',
        options: ['A', 'B', 'C', 'D'],
        correctOptionIndex: 3,
        explanation: 'Order from left to right: A, B, C, D (or E at end). With C between B and D, D is to the right of C.'
      },
      {
        title: '[Aptitude] A clock shows 3:15. What is the angle between the hour hand and the minute hand?',
        options: ['0 degrees', '7.5 degrees', '12 degrees', '15 degrees'],
        correctOptionIndex: 1,
        explanation: 'At 3:15, minute hand is at 90 deg. Hour hand has moved 15 * 0.5 = 7.5 deg past 90 deg. Angle = 7.5 degrees.'
      },
      {
        title: '[Coding] In distributed systems, what does the CAP theorem state?',
        options: [
          'Computers, Algorithms, and Protocols must always be synchronized',
          'A distributed data store can simultaneously provide at most two out of Consistency, Availability, and Partition Tolerance',
          'Cache, Access, and Performance are inversely correlated',
          'Bandwidth scales linearly with CPU cores'
        ],
        correctOptionIndex: 1,
        explanation: 'Eric Brewer’s CAP theorem states a distributed system can only guarantee 2 of Consistency, Availability, and Partition tolerance.'
      },
      {
        title: '[Coding] What is the amortized time complexity of inserting N elements into a dynamic array that doubles its capacity when full?',
        options: ['O(N log N)', 'O(N^2)', 'O(N) total, or O(1) amortized per insert', 'O(log N)'],
        correctOptionIndex: 2,
        explanation: 'Doubling capacity leads to a geometric sum of copies, yielding O(1) amortized time per insertion.'
      },
      {
        title: '[Coding] What is the time complexity of the Floyd-Warshall all-pairs shortest path algorithm?',
        options: ['O(V^2)', 'O(V^3)', 'O(E log V)', 'O(V + E)'],
        correctOptionIndex: 1,
        explanation: 'Floyd-Warshall uses three nested loops over vertices V, resulting in O(V^3) time complexity.'
      }
    ]
  }
];

export async function seedDefaultQuestionSets(): Promise<void> {
  try {
    const existingCount = await QuestionSet.countDocuments();
    if (existingCount >= 10) {
      console.log(`[QuestionSets] Already populated (${existingCount} sets exist).`);
      return;
    }

    console.log('[QuestionSets] Seeding 10 production assessment sets...');

    for (const def of DEFAULT_10_SETS) {
      const existing = await QuestionSet.findOne({ title: def.title });
      if (existing) continue;

      const questionIds = [];
      let calculatedMarks = 0;

      for (const q of def.questions) {
        const marks = q.marks || 1;
        calculatedMarks += marks;

        const newQ = await Question.create({
          type: 'mcq',
          title: q.title,
          description: q.explanation || '',
          marks,
          negativeMarks: 0,
          mcqData: {
            options: q.options,
            correctOptionIndex: q.correctOptionIndex,
            explanation: q.explanation
          }
        });
        questionIds.push(newQ._id);
      }

      await QuestionSet.create({
        title: def.title,
        description: def.description,
        category: def.category,
        difficulty: def.difficulty,
        durationMinutes: def.durationMinutes,
        questions: questionIds,
        totalMarks: calculatedMarks
      });
    }

    console.log('[QuestionSets] Successfully seeded 10 assessment sets into MongoDB!');
  } catch (error) {
    console.error('[QuestionSets] Error seeding sets:', error);
  }
}
