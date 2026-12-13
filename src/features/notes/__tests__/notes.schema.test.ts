import { NOTE_MAX_LENGTH, personalNoteSchema } from '../notes.schema';

describe('personalNoteSchema', () => {
  it('accepts a valid note and trims leading/trailing whitespace', () => {
    const parsed = personalNoteSchema.safeParse({
      text: '  Chapter 4 quote resonated deeply.  ',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.text).toBe('Chapter 4 quote resonated deeply.');
    }
  });

  it('rejects empty or whitespace-only notes', () => {
    expect(personalNoteSchema.safeParse({ text: '    ' }).success).toBe(false);
  });

  it('enforces the maximum character length', () => {
    const tooLong = 'a'.repeat(NOTE_MAX_LENGTH + 1);
    expect(personalNoteSchema.safeParse({ text: tooLong }).success).toBe(false);
  });
});
