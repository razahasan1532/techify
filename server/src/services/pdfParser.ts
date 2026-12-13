import pdfParse from 'pdf-parse';

export interface IParsedMcq {
  questionNumber: number;
  title: string;
  options: string[];
  correctOptionIndex: number; // 0 for A, 1 for B, 2 for C, 3 for D
  explanation?: string;
}

/**
 * Intelligent parser that extracts MCQs with 4 options and answers from PDF text
 */
export async function parsePdfQuestions(pdfBuffer: Buffer): Promise<IParsedMcq[]> {
  const data = await pdfParse(pdfBuffer);
  const rawText = data.text;

  const questions: IParsedMcq[] = [];

  // Normalize line endings and whitespace
  const cleanText = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Split into candidate blocks based on question numbering patterns:
  // e.g. "1.", "1)", "Q1.", "Q1:", "Question 1:", "1 -"
  const questionSplitRegex = /(?:\n|^)(?:Q(?:uestion)?\s*\d+[\.:\)]|\d+[\.\)]\s+)/i;
  const blocks = cleanText.split(questionSplitRegex).map((b) => b.trim()).filter((b) => b.length > 0);

  let qIndex = 1;

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    if (lines.length < 2) continue;

    // Detect Answer key if present in the block
    let correctOptionIndex = 0; // Default to option A
    let explanation = '';
    const filteredLines: string[] = [];

    for (const line of lines) {
      const ansMatch = line.match(/(?:Ans(?:wer)?|Correct(?:\s+Option)?|Key)[\s:=-]+[\(\[]?([A-Da-d1-4])[\)\]]?/i);
      if (ansMatch) {
        const key = ansMatch[1].toUpperCase();
        if (key === 'A' || key === '1') correctOptionIndex = 0;
        else if (key === 'B' || key === '2') correctOptionIndex = 1;
        else if (key === 'C' || key === '3') correctOptionIndex = 2;
        else if (key === 'D' || key === '4') correctOptionIndex = 3;

        // Check if there is an explanation
        const explMatch = line.split(/(?:Explanation|Reason):/i);
        if (explMatch.length > 1) {
          explanation = explMatch[1].trim();
        }
        continue;
      }

      if (line.match(/^Explanation:/i)) {
        explanation = line.replace(/^Explanation:\s*/i, '').trim();
        continue;
      }

      filteredLines.push(line);
    }

    // Now extract options: (A), (B), (C), (D) or A., B., C., D. or A), B), C), D)
    const blockText = filteredLines.join('\n');

    // Check for inline or multiline options
    const optionMatches = [
      ...blockText.matchAll(/(?:^|\n|\s+)(?:[\(\[]?([A-Da-d])[\.\)\]]\s*)([\s\S]*?)(?=(?:[\(\[]?[A-Da-d][\.\)\]]\s*)|$)/g)
    ];

    if (optionMatches.length >= 4) {
      // First part before the first option is the question title
      const firstOptionIndex = optionMatches[0].index || 0;
      const title = blockText.substring(0, firstOptionIndex).trim();

      const options = optionMatches.slice(0, 4).map((m) => m[2].trim().replace(/\n+/g, ' '));

      if (title && options.length === 4) {
        questions.push({
          questionNumber: qIndex++,
          title: title.replace(/\n+/g, ' '),
          options,
          correctOptionIndex,
          explanation
        });
      }
    } else {
      // Fallback: look for 4 distinct lines after the title
      if (filteredLines.length >= 5) {
        const title = filteredLines[0];
        const rawOptions = filteredLines.slice(1, 5).map((opt) =>
          opt.replace(/^[\(\[]?[A-Da-d1-4][\.\)\]\s]+/, '').trim()
        );

        questions.push({
          questionNumber: qIndex++,
          title,
          options: rawOptions,
          correctOptionIndex,
          explanation
        });
      }
    }
  }

  return questions;
}
