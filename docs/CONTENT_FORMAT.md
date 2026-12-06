# Word list format

Each level is one JSON file in `src/content/levels/`. The app loads every file in that folder and sorts the levels by
`order`. Run `npm run validate` after editing; the build runs it too.

```json
{
  "id": "level-1",
  "order": 1,
  "name": "Buzzing Beginner",
  "grade": "Grade 1",
  "icon": "🐣",
  "description": "One sentence shown on the level card.",
  "words": [
    {
      "word": "cat",
      "pos": "noun",
      "definition": "A small furry animal that purrs and is often kept as a pet.",
      "sentence": "The cat took a nap in the sun.",
      "origin": "Old English, from Late Latin.",
      "alternates": []
    }
  ]
}
```

| Field | Notes |
| --- | --- |
| `word` | The spelling. Letters, spaces, hyphens and apostrophes only. Each word may appear in only one level. |
| `pos` | Part of speech: noun, verb, adjective, adverb, pronoun, preposition, conjunction or interjection. |
| `definition` | Kid-friendly meaning. Must not contain the word itself. |
| `sentence` | Must use the word exactly as spelled. The word is blanked out on screen but read aloud. |
| `origin` | Language of origin, like a pronouncer would say. If it contains the word, it is blanked on screen. |
| `alternates` | Optional. Other spellings that count as correct, such as British spellings (`colour`). |

## Adding a level

Copy a level file, give it a new `id` and `order`, and fill in the words. Levels with a higher `order` come later on
the road to the big bee, and spelling bee mode climbs through them in that order.
