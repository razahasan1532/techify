import fs from 'fs';
import path from 'path';

/**
 * Creates a minimal valid uncompressed PDF file containing sample assessment MCQs
 */
export function generateSamplePdfBuffer(): Buffer {
  const content = `1. What is the average time complexity of searching in a Balanced Binary Search Tree?
A. O(1)
B. O(log n)
C. O(n)
D. O(n log n)
Answer: B
Explanation: In a balanced BST, the height is logarithmic.

2. Which data structure follows the First-In-First-Out (FIFO) principle?
A. Stack
B. Queue
C. Graph
D. Hash Table
Answer: B

3. Which of the following is NOT a primitive data type in Java?
A. int
B. boolean
C. String
D. double
Answer: C
Explanation: String is a class/reference type in Java.

4. What is the output of 3 + 2 + "7" in JavaScript?
A. 12
B. 57
C. 327
D. NaN
Answer: B
Explanation: 3 + 2 evaluates to 5, then string concatenation produces "57".
`;

  // Standard minimal valid PDF 1.4 stream
  const escapedText = content.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const lines = escapedText.split('\n');
  let streamText = 'BT /F1 11 Tf 50 720 Td 14 TL ';
  for (const line of lines) {
    streamText += `(${line}) ' `;
  }
  streamText += 'ET';

  const streamLength = Buffer.byteLength(streamText, 'utf8');

  const pdfString = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length ${streamLength} >>
stream
${streamText}
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000318 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
${400 + streamLength}
%%EOF`;

  return Buffer.from(pdfString, 'utf8');
}
