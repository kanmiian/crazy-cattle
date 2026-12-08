export const cluesBySam = {
  path: '/clues-by-sam',
  title: 'Clues by Sam: Daily Logic Puzzle and Spoiler-Free Guide',
  heading: 'Clues by Sam',
  description: 'Play the original Clues by Sam and learn a spoiler-free method for rows, neighbors, and exact counts in the daily deduction grid.',
  url: 'https://cluesbysam.com/',
  intro: 'Clues by Sam is a daily logic puzzle in which every person in a grid is innocent or criminal. Open the original game to solve today’s puzzle, or use the examples below to practice without seeing a solution.',
  sections: [
    ['Start with a clue you can prove', [
      'Find a clue that determines one person immediately. Select that person, choose innocent or criminal, and read any clue that appears. Once you know more, revisit the first clues. A clue that was inconclusive at the start can become decisive after one person is marked.',
      'If two possibilities both fit the evidence, leave the person undecided. The game checks whether a selection follows from the clues you have seen. See which fact would rule one option out before making another selection.'
    ]],
    ['Read the group and the count separately', [
      'Imagine a row of four people with exactly two criminals. If you have proved which two, the others must be innocent. If you have proved two are innocent instead, the last two must be criminals. Their jobs and names make no difference unless a clue refers to them.',
      'Check the group before doing the arithmetic. Rows run left to right and columns run top to bottom. A clue about neighbors includes diagonals, while a connected group uses only vertical or horizontal steps. Check whether the clue describes everyone in a group, a pair, or one seat.'
    ]],
    ['What to try when you get stuck', [
      'Pick a clue whose group is easy to trace. Count the known innocents, known criminals, and unknowns separately. If a count has already been filled, the remaining unknowns cannot be in that category. When a name appears in two clues, compare the groups for people they share.',
      'Use the original game’s Inspect feature if a term is unclear. The site lists its daily reset at midnight in New York and explains how accounts can save results and open past puzzles.'
    ]]
  ]
};
