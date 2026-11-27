export type TriviaImageQuestion = {
  id: string;
  image?: string;
};

export type TriviaImageLoader = (src: string) => Promise<void>;

function loadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error(`Unable to load trivia image: ${src}`));
    image.src = src;
  });
}

export async function preloadQuestionImages<T extends TriviaImageQuestion>(
  questions: readonly T[],
  load: TriviaImageLoader = loadImage,
): Promise<T[]> {
  const results = await Promise.all(questions.map(async question => {
    if (!question.image) return {question, available: true as const};
    try {
      await load(question.image);
      return {question, available: true as const};
    } catch (error) {
      console.warn('Skipping trivia question with an unavailable image.', question.id, question.image, error);
      return {question, available: false as const};
    }
  }));
  return results.filter(result => result.available).map(result => result.question);
}
