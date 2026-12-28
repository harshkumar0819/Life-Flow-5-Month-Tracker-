const DAILY_QUOTES: string[] = [
  'Small, honest hours compound into quiet mastery.',
  'Depth beats speed. Understand one thing cleanly today.',
  'Show up gently, write the code, close the notebook.',
  'Confusion is not failure — it is the edge of growth.',
  'Make it work clearly, then make it clean.',
  'Steady craft outlasts frantic motivation every time.',
  'A finished small commit is worth ten imagined architectures.',
  'Write notes your future self will thank you for.',
  'Learn the rule, build the example, break it once on purpose.',
  'Calm repetition turns unfamiliar ideas into instinct.',
  'Every hard problem shrinks once written plainly on paper.',
  'Protect your focus like a rare afternoon.',
  'Good engineers simplify before they optimize.',
  'Consistency is built on the ordinary Tuesdays.',
  'Explain it aloud in simple words — that reveals the real gap.',
  'Curiosity keeps the work light when the topic feels heavy.',
  'Respect the fundamentals; frameworks come and go.',
  'Document your mistakes cleanly; they are your fastest teacher.',
  'Leave the codebase calmer than you found it.',
  'Progress is measured in honest checkboxes, not busy hours.',
  'Take one quiet step past yesterday.',
  'Rest is part of the craft, not a break from it.',
  'Build something real enough to break — then learn to fix it.',
  'Clarity of thought shows up as clarity of code.',
  'You do not need to learn everything today, only today’s page.',
  'Trust the schedule; let the pen do its work.',
];

export function getDailyQuote(dayNumber: number): string {
  const index = Math.max(0, dayNumber - 1) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}
