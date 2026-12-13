import { Question } from '../models/Question.js';

interface DsaProblemSeed {
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  customDurationMinutes: number;
  marks: number;
  tags: string[];
  constraints: string;
  inputFormat: string;
  outputFormat: string;
  boilerplates: {
    python: string;
    java: string;
    cpp: string;
    c: string;
    javascript: string;
  };
  sampleCases: Array<{ input: string; output: string; explanation: string }>;
  hiddenCases: Array<{ input: string; output: string }>;
}

export const DSA_10_PROBLEMS: DsaProblemSeed[] = [
  // 1. Easy: Two Sum - 10 minutes
  {
    title: 'Two Sum - Target Pair Indices',
    description: `Given an array of integers 'nums' and an integer 'target', return indices of the two numbers such that they add up to 'target'.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. Return the answer as a list/array with the two 0-based indices.`,
    difficulty: 'Easy',
    customDurationMinutes: 10,
    marks: 10,
    tags: ['Array', 'Hash Table', 'Two Pointers'],
    constraints: `2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.`,
    inputFormat: `First line: integer N (array length)\nSecond line: N space-separated integers\nThird line: integer target`,
    outputFormat: `Print the two 0-based indices space-separated (e.g. "0 1")`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Write your code here
        # Return a list of two indices [index1, index2]
        pass

# --- Driver Code (Reads standard input, calls twoSum, prints result) ---
if __name__ == '__main__':
    import sys
    lines = sys.stdin.read().split()
    if lines:
        n = int(lines[0])
        nums = [int(x) for x in lines[1:n+1]]
        target = int(lines[n+1])
        ans = Solution().twoSum(nums, target)
        if ans and len(ans) >= 2:
            print(f"{ans[0]} {ans[1]}")
`,
      java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here
        // Return an array with two indices: new int[]{index1, index2}
        return new int[]{};
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int target = sc.nextInt();
        
        Solution sol = new Solution();
        int[] ans = sol.twoSum(nums, target);
        if (ans != null && ans.length >= 2) {
            System.out.println(ans[0] + " " + ans[1]);
        }
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your code here
        // Return a vector with two indices: {index1, index2}
        return {};
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;
    
    Solution sol;
    vector<int> ans = sol.twoSum(nums, target);
    if (ans.size() >= 2) {
        cout << ans[0] << " " << ans[1] << "\\n";
    }
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

/**
 * Note: The returned array must be malloced.
 */
int* twoSum(int* nums, int numsSize, int target, int* returnSize) {
    *returnSize = 2;
    int* result = (int*)malloc(2 * sizeof(int));
    // Write your code here
    
    return result;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *nums = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    int target;
    scanf("%d", &target);
    
    int returnSize = 0;
    int* ans = twoSum(nums, n, target, &returnSize);
    if (ans != NULL && returnSize >= 2) {
        printf("%d %d\\n", ans[0], ans[1]);
        free(ans);
    }
    free(nums);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
    // Write your code here
    // Return an array of two indices [index1, index2]
    return [];
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length < 2) return;
    const n = parseInt(input[0], 10);
    const nums = input.slice(1, n + 1).map(Number);
    const target = parseInt(input[n + 1], 10);
    
    const ans = twoSum(nums, target);
    if (ans && ans.length >= 2) {
        console.log(ans[0] + ' ' + ans[1]);
    }
}

main();
`
    },
    sampleCases: [
      { input: `4\n2 7 11 15\n9`, output: `0 1`, explanation: `nums[0] + nums[1] == 9, so indices 0 and 1 are printed.` },
      { input: `3\n3 2 4\n6`, output: `1 2`, explanation: `nums[1] + nums[2] == 6, so indices 1 and 2 are printed.` },
      { input: `2\n3 3\n6`, output: `0 1`, explanation: `nums[0] + nums[1] == 6, so indices 0 and 1 are printed.` }
    ],
    hiddenCases: [
      { input: `5\n1 5 8 10 14\n18`, output: `2 3` },
      { input: `6\n-3 4 3 90 2 1\n0`, output: `0 2` },
      { input: `4\n100 200 500 1000\n700`, output: `1 2` },
      { input: `5\n-10 -3 1 4 10\n0`, output: `0 4` },
      { input: `4\n5 75 25 10\n100`, output: `1 2` },
      { input: `6\n1 2 3 4 5 6\n11`, output: `4 5` },
      { input: `5\n1000000 500000 250000 750000 100\n1000100`, output: `0 4` }
    ]
  },

  // 2. Easy: Valid Parentheses - 10 minutes
  {
    title: 'Valid Parentheses Expression',
    description: `Given a string 's' containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: 'Easy',
    customDurationMinutes: 10,
    marks: 10,
    tags: ['Stack', 'String'],
    constraints: `1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.`,
    inputFormat: `A single line containing the string of parentheses`,
    outputFormat: `Print "true" or "false" (lowercase)`,
    boilerplates: {
      python: `# Python 3

class Solution:
    def isValid(self, s: str) -> bool:
        # Write your code here
        # Return True if valid, False otherwise
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    s = sys.stdin.read().strip()
    ans = Solution().isValid(s)
    print("true" if ans else "false")
`,
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // Write your code here
        // Return true if valid, false otherwise
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNext() ? sc.next().trim() : "";
        Solution sol = new Solution();
        boolean ans = sol.isValid(s);
        System.out.println(ans ? "true" : "false");
    }
}
`,
      cpp: `#include <iostream>
#include <string>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // Write your code here
        // Return true if valid, false otherwise
        return false;
    }
};

int main() {
    string s;
    if (!(cin >> s)) s = "";
    Solution sol;
    cout << (sol.isValid(s) ? "true" : "false") << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdbool.h>

bool isValid(char* s) {
    // Write your code here
    // Return true if valid, false otherwise
    return false;
}

int main() {
    char s[10005];
    if (scanf("%s", s) != 1) {
        printf("true\\n");
        return 0;
    }
    printf(isValid(s) ? "true\\n" : "false\\n");
    return 0;
}
`,
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
    // Write your code here
    // Return true if valid, false otherwise
    return false;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const s = fs.readFileSync(0, 'utf-8').trim();
    const ans = isValid(s);
    console.log(ans ? "true" : "false");
}

main();
`
    },
    sampleCases: [
      { input: `()`, output: `true`, explanation: `Simple open and close parenthesis match.` },
      { input: `()[]{}`, output: `true`, explanation: `All sets of brackets are matched in order.` },
      { input: `(]`, output: `false`, explanation: `Closing bracket does not match the opening parenthesis.` }
    ],
    hiddenCases: [
      { input: `([{}])`, output: `true` },
      { input: `[(])`, output: `false` },
      { input: `[`, output: `false` },
      { input: `]`, output: `false` },
      { input: `{[]()}`, output: `true` },
      { input: `(((((((((())))))))))`, output: `true` },
      { input: `(((((((((()))))))))`, output: `false` }
    ]
  },

  // 3. Easy: Palindrome Number - 10 minutes
  {
    title: 'Palindrome Number Verification',
    description: `Given an integer x, return true if x is a palindrome, and false otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward. For example, 121 is a palindrome while 123 is not. Negative numbers are not palindromes.`,
    difficulty: 'Easy',
    customDurationMinutes: 10,
    marks: 10,
    tags: ['Math'],
    constraints: `-2^31 <= x <= 2^31 - 1`,
    inputFormat: `Single line with integer x`,
    outputFormat: `Print "true" or "false"`,
    boilerplates: {
      python: `# Python 3

class Solution:
    def isPalindrome(self, x: int) -> bool:
        # Write your code here
        # Return True if x is palindrome, False otherwise
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    token = sys.stdin.read().strip()
    if token:
        ans = Solution().isPalindrome(int(token))
        print("true" if ans else "false")
`,
      java: `import java.util.*;

class Solution {
    public boolean isPalindrome(int x) {
        // Write your code here
        // Return true if x is palindrome, false otherwise
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int x = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.isPalindrome(x) ? "true" : "false");
    }
}
`,
      cpp: `#include <iostream>
using namespace std;

class Solution {
public:
    bool isPalindrome(int x) {
        // Write your code here
        // Return true if x is palindrome, false otherwise
        return false;
    }
};

int main() {
    int x;
    if (!(cin >> x)) return 0;
    Solution sol;
    cout << (sol.isPalindrome(x) ? "true" : "false") << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdbool.h>

bool isPalindrome(int x) {
    // Write your code here
    // Return true if x is palindrome, false otherwise
    return false;
}

int main() {
    int x;
    if (scanf("%d", &x) != 1) return 0;
    printf(isPalindrome(x) ? "true\\n" : "false\\n");
    return 0;
}
`,
      javascript: `/**
 * @param {number} x
 * @return {boolean}
 */
function isPalindrome(x) {
    // Write your code here
    // Return true if x is palindrome, false otherwise
    return false;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (!input) return;
    const x = parseInt(input, 10);
    console.log(isPalindrome(x) ? "true" : "false");
}

main();
`
    },
    sampleCases: [
      { input: `121`, output: `true`, explanation: `121 reads as 121 from left to right and right to left.` },
      { input: `-121`, output: `false`, explanation: `From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome.` },
      { input: `10`, output: `false`, explanation: `Reads 01 from right to left. Therefore it is not a palindrome.` }
    ],
    hiddenCases: [
      { input: `0`, output: `true` },
      { input: `12321`, output: `true` },
      { input: `1000021`, output: `false` },
      { input: `123454321`, output: `true` },
      { input: `-101`, output: `false` },
      { input: `7`, output: `true` },
      { input: `1001`, output: `true` }
    ]
  },

  // 4. Medium: Maximum Subarray (Kadane's Algorithm) - 20 minutes
  {
    title: "Maximum Subarray Sum (Kadane's)",
    description: `Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nA subarray is a contiguous non-empty sequence of elements within an array.`,
    difficulty: 'Medium',
    customDurationMinutes: 20,
    marks: 20,
    tags: ['Array', 'Dynamic Programming', 'Divide and Conquer'],
    constraints: `1 <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4`,
    inputFormat: `First line: integer N\nSecond line: N space-separated integers`,
    outputFormat: `Print the maximum subarray sum`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        # Write your code here
        # Return the maximum subarray sum
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        n = int(tokens[0])
        nums = [int(x) for x in tokens[1:n+1]]
        ans = Solution().maxSubArray(nums)
        print(ans)
`,
      java: `import java.util.*;

class Solution {
    public int maxSubArray(int[] nums) {
        // Write your code here
        // Return the maximum subarray sum
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.maxSubArray(nums));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        // Write your code here
        // Return the maximum subarray sum
        return 0;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    cout << sol.maxSubArray(nums) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int maxSubArray(int* nums, int numsSize) {
    // Write your code here
    // Return the maximum subarray sum
    return 0;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *nums = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", maxSubArray(nums, n));
    free(nums);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function maxSubArray(nums) {
    // Write your code here
    // Return the maximum subarray sum
    return 0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length === 0) return;
    const n = parseInt(input[0], 10);
    const nums = input.slice(1, n + 1).map(Number);
    console.log(maxSubArray(nums));
}

main();
`
    },
    sampleCases: [
      { input: `9\n-2 1 -3 4 -1 2 1 -5 4`, output: `6`, explanation: `The subarray [4, -1, 2, 1] has the largest sum 6.` },
      { input: `1\n1`, output: `1`, explanation: `Single element array.` },
      { input: `5\n5 4 -1 7 8`, output: `23`, explanation: `The entire array has the largest sum 23.` }
    ],
    hiddenCases: [
      { input: `4\n-1 -2 -3 -4`, output: `-1` },
      { input: `6\n-2 -1 -3 -4 -1 -2`, output: `-1` },
      { input: `5\n1 2 3 4 5`, output: `15` },
      { input: `7\n-2 1 -3 4 -1 2 1`, output: `6` },
      { input: `3\n-2 1 -2`, output: `1` },
      { input: `5\n8 -19 5 -4 20`, output: `21` },
      { input: `8\n10 -5 10 -5 10 -5 10 -5`, output: `25` }
    ]
  },

  // 5. Medium: Container With Most Water - 20 minutes
  {
    title: 'Container With Most Water',
    description: `You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).\n\nFind two lines that together with the x-axis form a container, such that the container contains the most water. Return the maximum amount of water a container can store.`,
    difficulty: 'Medium',
    customDurationMinutes: 20,
    marks: 20,
    tags: ['Array', 'Two Pointers', 'Greedy'],
    constraints: `n == height.length\n2 <= n <= 10^5\n0 <= height[i] <= 10^4`,
    inputFormat: `First line: integer N\nSecond line: N space-separated integers`,
    outputFormat: `Print the maximum water area (integer)`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def maxArea(self, height: List[int]) -> int:
        # Write your code here
        # Return the maximum water area
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        n = int(tokens[0])
        height = [int(x) for x in tokens[1:n+1]]
        ans = Solution().maxArea(height)
        print(ans)
`,
      java: `import java.util.*;

class Solution {
    public int maxArea(int[] height) {
        // Write your code here
        // Return the maximum water area
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] height = new int[n];
        for (int i = 0; i < n; i++) height[i] = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.maxArea(height));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    int maxArea(vector<int>& height) {
        // Write your code here
        // Return the maximum water area
        return 0;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];
    Solution sol;
    cout << sol.maxArea(height) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int maxArea(int* height, int heightSize) {
    // Write your code here
    // Return the maximum water area
    return 0;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *height = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &height[i]);
    printf("%d\\n", maxArea(height, n));
    free(height);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function maxArea(height) {
    // Write your code here
    // Return the maximum water area
    return 0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length === 0) return;
    const n = parseInt(tokens[0], 10);
    const height = tokens.slice(1, n + 1).map(Number);
    console.log(maxArea(height));
}

main();
`
    },
    sampleCases: [
      { input: `9\n1 8 6 2 5 4 8 3 7`, output: `49`, explanation: `The max area is between index 1 and 8: min(8, 7) * (8 - 1) = 49.` },
      { input: `2\n1 1`, output: `1`, explanation: `Distance is 1, height is 1, area is 1.` },
      { input: `5\n4 3 2 1 4`, output: `16`, explanation: `min(4, 4) * (4 - 0) = 16.` }
    ],
    hiddenCases: [
      { input: `4\n1 2 4 3`, output: `4` },
      { input: `7\n2 3 4 5 18 17 6`, output: `17` },
      { input: `3\n1 2 1`, output: `2` },
      { input: `5\n1 1 1 1 1`, output: `4` },
      { input: `6\n10 9 8 7 6 5`, output: `25` },
      { input: `4\n5 1 1 5`, output: `15` },
      { input: `5\n10 1 1 1 10`, output: `40` }
    ]
  },

  // 6. Medium: Longest Substring Without Repeating Characters - 20 minutes
  {
    title: 'Longest Substring Without Repeating Characters',
    description: `Given a string s, find the length of the longest substring without duplicate characters.`,
    difficulty: 'Medium',
    customDurationMinutes: 20,
    marks: 20,
    tags: ['Hash Table', 'String', 'Sliding Window'],
    constraints: `0 <= s.length <= 5 * 10^4\ns consists of English letters, digits, symbols and spaces.`,
    inputFormat: `A single line containing string s (may be empty)`,
    outputFormat: `Print the length of the longest substring as an integer`,
    boilerplates: {
      python: `# Python 3

class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Write your code here
        # Return the length of the longest substring without duplicate characters
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    s = sys.stdin.read().rstrip('\\r\\n')
    ans = Solution().lengthOfLongestSubstring(s)
    print(ans if ans is not None else 0)
`,
      java: `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Write your code here
        // Return the length of the longest substring without duplicate characters
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        Solution sol = new Solution();
        System.out.println(sol.lengthOfLongestSubstring(s));
    }
}
`,
      cpp: `#include <iostream>
#include <string>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Write your code here
        // Return the length of the longest substring without duplicate characters
        return 0;
    }
};

int main() {
    string s;
    getline(cin, s);
    Solution sol;
    cout << sol.lengthOfLongestSubstring(s) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <string.h>

int lengthOfLongestSubstring(char* s) {
    // Write your code here
    // Return the length of the longest substring without duplicate characters
    return 0;
}

int main() {
    char s[50005] = "";
    if (fgets(s, sizeof(s), stdin) != NULL) {
        s[strcspn(s, "\\r\\n")] = '\\0';
    }
    printf("%d\\n", lengthOfLongestSubstring(s));
    return 0;
}
`,
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
    // Write your code here
    // Return the length of the longest substring without duplicate characters
    return 0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const s = fs.readFileSync(0, 'utf-8').replace(/[\\r\\n]+$/, '');
    console.log(lengthOfLongestSubstring(s));
}

main();
`
    },
    sampleCases: [
      { input: `abcabcbb`, output: `3`, explanation: `The answer is "abc", with the length of 3.` },
      { input: `bbbbb`, output: `1`, explanation: `The answer is "b", with the length of 1.` },
      { input: `pwwkew`, output: `3`, explanation: `The answer is "wke", with the length of 3.` }
    ],
    hiddenCases: [
      { input: ``, output: `0` },
      { input: ` `, output: `1` },
      { input: `au`, output: `2` },
      { input: `dvdf`, output: `3` },
      { input: `anviaj`, output: `5` },
      { input: `abcdefghijklmnopqrstuvwxyz`, output: `26` },
      { input: `tmmzuxt`, output: `5` }
    ]
  },

  // 7. Medium: 3Sum - 20 minutes
  {
    title: 'Three Sum - Unique Triplets Summing to Zero',
    description: `Given an integer array nums, return the count of all unique triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.`,
    difficulty: 'Medium',
    customDurationMinutes: 20,
    marks: 20,
    tags: ['Array', 'Two Pointers', 'Sorting'],
    constraints: `3 <= nums.length <= 3000\n-10^5 <= nums[i] <= 10^5`,
    inputFormat: `First line: integer N\nSecond line: N space-separated integers`,
    outputFormat: `Print the total count of unique triplets summing to 0`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def threeSumCount(self, nums: List[int]) -> int:
        # Write your code here
        # Return the count of unique triplets [a, b, c] such that a + b + c == 0
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        n = int(tokens[0])
        nums = [int(x) for x in tokens[1:n+1]]
        ans = Solution().threeSumCount(nums)
        print(ans if ans is not None else 0)
`,
      java: `import java.util.*;

class Solution {
    public int threeSumCount(int[] nums) {
        // Write your code here
        // Return the count of unique triplets [a, b, c] such that a + b + c == 0
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.threeSumCount(nums));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    int threeSumCount(vector<int>& nums) {
        // Write your code here
        // Return the count of unique triplets [a, b, c] such that a + b + c == 0
        return 0;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    Solution sol;
    cout << sol.threeSumCount(nums) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int threeSumCount(int* nums, int numsSize) {
    // Write your code here
    // Return the count of unique triplets [a, b, c] such that a + b + c == 0
    return 0;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *nums = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", threeSumCount(nums, n));
    free(nums);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function threeSumCount(nums) {
    // Write your code here
    // Return the count of unique triplets [a, b, c] such that a + b + c == 0
    return 0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length === 0) return;
    const n = parseInt(tokens[0], 10);
    const nums = tokens.slice(1, n + 1).map(Number);
    console.log(threeSumCount(nums));
}

main();
`
    },
    sampleCases: [
      { input: `6\n-1 0 1 2 -1 -4`, output: `2`, explanation: `The distinct triplets are [-1, -1, 2] and [-1, 0, 1]. Count is 2.` },
      { input: `3\n0 1 1`, output: `0`, explanation: `No triplet sums up to 0.` },
      { input: `3\n0 0 0`, output: `1`, explanation: `Only triplet is [0, 0, 0].` }
    ],
    hiddenCases: [
      { input: `4\n-2 0 1 1`, output: `1` },
      { input: `5\n-1 0 1 0 -1`, output: `1` },
      { input: `7\n-4 -2 -2 -2 0 1 2`, output: `1` },
      { input: `6\n-2 0 0 2 2 2`, output: `1` },
      { input: `5\n1 2 -2 -1 0`, output: `2` },
      { input: `6\n-5 1 2 3 4 5`, output: `2` },
      { input: `8\n-3 -2 -1 0 1 2 3 4`, output: `6` }
    ]
  },

  // 8. Medium: Coin Change - 20 minutes
  {
    title: 'Coin Change - Minimum Coins',
    description: `You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.\n\nYou may assume that you have an infinite number of each kind of coin.`,
    difficulty: 'Medium',
    customDurationMinutes: 20,
    marks: 20,
    tags: ['Array', 'Dynamic Programming', 'Breadth-First Search'],
    constraints: `1 <= coins.length <= 12\n1 <= coins[i] <= 2^31 - 1\n0 <= amount <= 10^4`,
    inputFormat: `First line: integer N (coins count)\nSecond line: N space-separated coin denominations\nThird line: target amount`,
    outputFormat: `Print the minimum number of coins, or -1`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        # Write your code here
        # Return the fewest coins needed to make up amount, or -1
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        n = int(tokens[0])
        coins = [int(x) for x in tokens[1:n+1]]
        amount = int(tokens[n+1])
        ans = Solution().coinChange(coins, amount)
        print(ans if ans is not None else -1)
`,
      java: `import java.util.*;

class Solution {
    public int coinChange(int[] coins, int amount) {
        // Write your code here
        // Return the fewest coins needed to make up amount, or -1
        return -1;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        int amount = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.coinChange(coins, amount));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // Write your code here
        // Return the fewest coins needed to make up amount, or -1
        return -1;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> coins(n);
    for (int i = 0; i < n; i++) cin >> coins[i];
    int amount;
    cin >> amount;
    Solution sol;
    cout << sol.coinChange(coins, amount) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int coinChange(int* coins, int coinsSize, int amount) {
    // Write your code here
    // Return the fewest coins needed to make up amount, or -1
    return -1;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *coins = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &coins[i]);
    int amount;
    scanf("%d", &amount);
    printf("%d\\n", coinChange(coins, n, amount));
    free(coins);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} coins
 * @param {number} amount
 * @return {number}
 */
function coinChange(coins, amount) {
    // Write your code here
    // Return the fewest coins needed to make up amount, or -1
    return -1;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length === 0) return;
    const n = parseInt(tokens[0], 10);
    const coins = tokens.slice(1, n + 1).map(Number);
    const amount = parseInt(tokens[n + 1], 10);
    console.log(coinChange(coins, amount));
}

main();
`
    },
    sampleCases: [
      { input: `3\n1 2 5\n11`, output: `3`, explanation: `11 = 5 + 5 + 1 (3 coins)` },
      { input: `1\n2\n3`, output: `-1`, explanation: `Amount 3 cannot be formed with denomination 2.` },
      { input: `1\n1\n0`, output: `0`, explanation: `Amount 0 requires 0 coins.` }
    ],
    hiddenCases: [
      { input: `1\n1\n1`, output: `1` },
      { input: `1\n1\n2`, output: `2` },
      { input: `4\n1 2 5 10\n18`, output: `4` },
      { input: `3\n2 3 5\n1`, output: `-1` },
      { input: `4\n186 419 83 408\n6249`, output: `20` },
      { input: `4\n1 5 10 25\n99`, output: `9` },
      { input: `3\n7 2 3\n11`, output: `3` }
    ]
  },

  // 9. Hard: Trapping Rain Water - 30 minutes
  {
    title: 'Trapping Rain Water',
    description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
    difficulty: 'Hard',
    customDurationMinutes: 30,
    marks: 30,
    tags: ['Array', 'Two Pointers', 'Dynamic Programming', 'Stack', 'Monotonic Stack'],
    constraints: `n == height.length\n1 <= n <= 2 * 10^4\n0 <= height[i] <= 10^5`,
    inputFormat: `First line: integer N\nSecond line: N space-separated elevation bars`,
    outputFormat: `Print the total units of trapped rain water (integer)`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def trap(self, height: List[int]) -> int:
        # Write your code here
        # Return the total units of trapped rain water
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        n = int(tokens[0])
        height = [int(x) for x in tokens[1:n+1]]
        ans = Solution().trap(height)
        print(ans if ans is not None else 0)
`,
      java: `import java.util.*;

class Solution {
    public int trap(int[] height) {
        // Write your code here
        // Return the total units of trapped rain water
        return 0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] height = new int[n];
        for (int i = 0; i < n; i++) height[i] = sc.nextInt();
        Solution sol = new Solution();
        System.out.println(sol.trap(height));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

class Solution {
public:
    int trap(vector<int>& height) {
        // Write your code here
        // Return the total units of trapped rain water
        return 0;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];
    Solution sol;
    cout << sol.trap(height) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int trap(int* height, int heightSize) {
    // Write your code here
    // Return the total units of trapped rain water
    return 0;
}

int main() {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *height = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &height[i]);
    printf("%d\\n", trap(height, n));
    free(height);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} height
 * @return {number}
 */
function trap(height) {
    // Write your code here
    // Return the total units of trapped rain water
    return 0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length === 0) return;
    const n = parseInt(tokens[0], 10);
    const height = tokens.slice(1, n + 1).map(Number);
    console.log(trap(height));
}

main();
`
    },
    sampleCases: [
      { input: `12\n0 1 0 2 1 0 1 3 2 1 2 1`, output: `6`, explanation: `6 units of rain water are trapped between the bars.` },
      { input: `6\n4 2 0 3 2 5`, output: `9`, explanation: `9 units of rain water are trapped.` },
      { input: `3\n1 0 2`, output: `1`, explanation: `1 unit of water can be stored in the middle index.` }
    ],
    hiddenCases: [
      { input: `1\n0`, output: `0` },
      { input: `2\n2 0`, output: `0` },
      { input: `4\n3 0 0 3`, output: `6` },
      { input: `5\n5 4 1 2 5`, output: `8` },
      { input: `6\n0 2 0 2 0 2`, output: `4` },
      { input: `7\n1 2 3 4 5 6 7`, output: `0` },
      { input: `8\n5 2 1 2 1 5 1 2`, output: `15` }
    ]
  },

  // 10. Hard: Median of Two Sorted Arrays - 30 minutes
  {
    title: 'Median of Two Sorted Arrays',
    description: `Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)). Format output to 1 decimal place (e.g. 2.0).`,
    difficulty: 'Hard',
    customDurationMinutes: 30,
    marks: 30,
    tags: ['Array', 'Binary Search', 'Divide and Conquer'],
    constraints: `nums1.length == m\nnums2.length == n\n0 <= m <= 1000\n0 <= n <= 1000\n1 <= m + n <= 2000`,
    inputFormat: `First line: integer M\nSecond line: M space-separated integers for nums1\nThird line: integer N\nFourth line: N space-separated integers for nums2`,
    outputFormat: `Print the median formatted with 1 decimal place (e.g. "2.0")`,
    boilerplates: {
      python: `# Python 3
from typing import List

class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        # Write your code here
        # Return the median as a float
        pass

# --- Driver Code ---
if __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().split()
    if tokens:
        idx = 0
        m = int(tokens[idx]); idx += 1
        nums1 = [int(tokens[idx + i]) for i in range(m)]; idx += m
        n = int(tokens[idx]); idx += 1
        nums2 = [int(tokens[idx + i]) for i in range(n)]; idx += n
        ans = Solution().findMedianSortedArrays(nums1, nums2)
        print(f"{float(ans):.1f}" if ans is not None else "0.0")
`,
      java: `import java.util.*;

class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // Write your code here
        // Return the median as a double
        return 0.0;
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int m = sc.nextInt();
        int[] nums1 = new int[m];
        for (int i = 0; i < m; i++) nums1[i] = sc.nextInt();
        int n = sc.nextInt();
        int[] nums2 = new int[n];
        for (int i = 0; i < n; i++) nums2[i] = sc.nextInt();
        Solution sol = new Solution();
        double ans = sol.findMedianSortedArrays(nums1, nums2);
        System.out.printf(Locale.US, "%.1f\\n", ans);
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        // Write your code here
        // Return the median as a double
        return 0.0;
    }
};

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    int m;
    if (!(cin >> m)) return 0;
    vector<int> nums1(m);
    for (int i = 0; i < m; i++) cin >> nums1[i];
    int n;
    cin >> n;
    vector<int> nums2(n);
    for (int i = 0; i < n; i++) cin >> nums2[i];
    Solution sol;
    cout << fixed << setprecision(1) << sol.findMedianSortedArrays(nums1, nums2) << "\\n";
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

double findMedianSortedArrays(int* nums1, int nums1Size, int* nums2, int nums2Size) {
    // Write your code here
    // Return the median as a double
    return 0.0;
}

int main() {
    int m;
    if (scanf("%d", &m) != 1) return 0;
    int *nums1 = (int *)malloc(m * sizeof(int));
    for (int i = 0; i < m; i++) scanf("%d", &nums1[i]);
    int n;
    scanf("%d", &n);
    int *nums2 = (int *)malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &nums2[i]);
    printf("%.1f\\n", findMedianSortedArrays(nums1, m, nums2, n));
    free(nums1);
    free(nums2);
    return 0;
}
`,
      javascript: `/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number}
 */
function findMedianSortedArrays(nums1, nums2) {
    // Write your code here
    // Return the median as a number
    return 0.0;
}

// --- Driver Code ---
const fs = require('fs');

function main() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length === 0) return;
    let idx = 0;
    const m = parseInt(tokens[idx++], 10);
    const nums1 = tokens.slice(idx, idx + m).map(Number);
    idx += m;
    const n = parseInt(tokens[idx++], 10);
    const nums2 = tokens.slice(idx, idx + n).map(Number);
    const ans = findMedianSortedArrays(nums1, nums2);
    console.log(ans !== undefined ? ans.toFixed(1) : "0.0");
}

main();
`
    },
    sampleCases: [
      { input: `2\n1 3\n1\n2`, output: `2.0`, explanation: `merged array = [1, 2, 3] and median is 2.0.` },
      { input: `2\n1 2\n2\n3 4`, output: `2.5`, explanation: `merged array = [1, 2, 3, 4] and median is (2 + 3) / 2 = 2.5.` },
      { input: `1\n0\n1\n0`, output: `0.0`, explanation: `merged array = [0, 0] and median is 0.0.` }
    ],
    hiddenCases: [
      { input: `0\n1\n1`, output: `1.0` },
      { input: `2\n2 4\n0`, output: `3.0` },
      { input: `3\n1 5 9\n2\n2 6`, output: `5.0` },
      { input: `4\n1 3 5 7\n4\n2 4 6 8`, output: `4.5` },
      { input: `5\n1 2 3 4 5\n5\n6 7 8 9 10`, output: `5.5` },
      { input: `1\n100\n1\n200`, output: `150.0` },
      { input: `3\n1 2 6\n3\n3 4 5`, output: `3.5` }
    ]
  }
];

export const seedDsaProblems = async (): Promise<void> => {
  try {
    for (const prob of DSA_10_PROBLEMS) {
      const existing = await Question.findOne({ title: prob.title, isDsaBank: true });
      if (existing) {
        existing.description = prob.description;
        existing.difficulty = prob.difficulty;
        existing.customDurationMinutes = prob.customDurationMinutes;
        existing.marks = prob.marks;
        existing.tags = prob.tags;
        existing.codingData = {
          constraints: prob.constraints,
          inputFormat: prob.inputFormat,
          outputFormat: prob.outputFormat,
          boilerplates: prob.boilerplates,
          sampleCases: prob.sampleCases,
          hiddenCases: prob.hiddenCases,
          timeLimit: 2,
          memoryLimit: 256
        };
        await existing.save();
      } else {
        await Question.create({
          type: 'coding',
          title: prob.title,
          description: prob.description,
          difficulty: prob.difficulty,
          customDurationMinutes: prob.customDurationMinutes,
          marks: prob.marks,
          tags: prob.tags,
          isDsaBank: true,
          codingData: {
            constraints: prob.constraints,
            inputFormat: prob.inputFormat,
            outputFormat: prob.outputFormat,
            boilerplates: prob.boilerplates,
            sampleCases: prob.sampleCases,
            hiddenCases: prob.hiddenCases,
            timeLimit: 2,
            memoryLimit: 256
          }
        });
      }
    }
    const count = await Question.countDocuments({ isDsaBank: true });
    console.log(`[DsaBank] Successfully synced ${count} DSA problem starter boilerplates!`);
  } catch (err) {
    console.error('[DsaBank] Seeding error:', err);
  }
};
