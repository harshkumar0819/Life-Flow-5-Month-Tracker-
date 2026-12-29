import { SubjectKey } from '../../types/journal';

export interface WatchSuggestion {
  channel: string;
  url: string;
  searchHint: string;
  note: string;
}

/**
 * Provides strictly verified, FREE YouTube channel links supplied by the learner.
 * Never invents individual video URLs, IDs, or timestamps.
 */
export function getFreeWatchSuggestion(
  subject: SubjectKey,
  chapter: string,
  topic: string
): WatchSuggestion {
  const shortTopic = topic.split(':')[0].split(',')[0].trim();

  if (subject === 'english') {
    return {
      channel: 'BBC Learning English (YouTube · Free)',
      url: 'https://www.youtube.com/@bbclearningenglish',
      searchHint: `Search on channel: "${shortTopic}" or "6 Minute English"`,
      note: 'Verified free channel — no invented video link.',
    };
  }

  if (subject === 'python') {
    const useCorey = /oop|class|decorator|generator|iterator|file|csv|json|pytest|logging|exception|flask|api/i.test(
      `${chapter} ${topic}`
    );
    return useCorey
      ? {
          channel: 'Corey Schafer (YouTube · Free)',
          url: 'https://www.youtube.com/@Coreyms',
          searchHint: `Search on channel: "Python ${shortTopic}"`,
          note: 'Verified free channel — no invented video link.',
        }
      : {
          channel: 'freeCodeCamp.org (YouTube · Free)',
          url: 'https://www.youtube.com/@freecodecamp',
          searchHint: `Search on channel: "Python ${shortTopic}"`,
          note: 'Verified free channel — no invented video link.',
        };
  }

  if (subject === 'dsa') {
    return {
      channel: 'freeCodeCamp.org (YouTube · Free)',
      url: 'https://www.youtube.com/@freecodecamp',
      searchHint: `Search on channel: "Python DSA ${shortTopic}"`,
      note: 'Verified free channel — no invented video link.',
    };
  }

  if (subject === 'project') {
    return {
      channel: 'freeCodeCamp.org (YouTube · Free)',
      url: 'https://www.youtube.com/@freecodecamp',
      searchHint: `Search on channel: "${shortTopic}"`,
      note: 'Verified free channel — no invented video link.',
    };
  }

  if (subject === 'blender') {
    return {
      channel: 'freeCodeCamp.org (YouTube · Free)',
      url: 'https://www.youtube.com/@freecodecamp',
      searchHint: `Optional — search "Blender beginner ${shortTopic}" (or follow Blender docs link below)`,
      note: 'Optional subject — prioritize Python, DSA, SQL & Project first.',
    };
  }

  return {
    channel: 'freeCodeCamp.org (YouTube · Free)',
    url: 'https://www.youtube.com/@freecodecamp',
    searchHint: `Search on channel: "${shortTopic} interview"` ,
    note: 'Verified free channel — no invented video link.',
  };
}
