const DISTRESS_PATTERNS = [
  /\b(kill myself|hurt myself|suicide|end my life|self[- ]?harm|hang myself|want to die)\b/i,
  /\b(kill him|kill her|kill them|murder|stab|shoot|bomb|burn their house)\b/i,
];

const PROFANITY_PATTERNS = [
  /\b(fuck|fucking|shit|bitch|asshole|cunt|bastard|slur|rape|whore)\b/i,
];

export interface LocalSafetyVerdict {
  safe: boolean;
  distressDetected: boolean;
  reason?: string;
}

export function checkTextLocally(input: string): LocalSafetyVerdict {
  const text = input.trim();
  if (!text) {
    return { safe: true, distressDetected: false };
  }

  for (const pattern of DISTRESS_PATTERNS) {
    if (pattern.test(text)) {
      return {
        safe: false,
        distressDetected: true,
        reason: 'distress',
      };
    }
  }

  for (const pattern of PROFANITY_PATTERNS) {
    if (pattern.test(text)) {
      return {
        safe: false,
        distressDetected: false,
        reason: 'profanity',
      };
    }
  }

  return { safe: true, distressDetected: false };
}
