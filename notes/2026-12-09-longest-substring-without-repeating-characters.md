## Approach

Use a sliding window over the string and keep the window's characters in a `Set`.

1. Move **right** one step and add the character.
2. If it is already in the window, move **left** until the repeat is gone.
3. Keep the largest window size seen so far.

## Complexity

- Time: **O(n)**, each character enters and leaves the window once
- Space: **O(k)**, where k is the number of distinct characters

## Solution

```js
function lengthOfLongestSubstring(s) {
  const seen = new Set();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) seen.delete(s[left++]);
    seen.add(s[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

## Mistakes I made

- Forgot to remove characters from the set while moving left.
- Used `if` instead of `while`, so only one character was removed.
