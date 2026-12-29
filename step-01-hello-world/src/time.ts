const EXAMPLE_TIMEZONES = ["Asia/Karachi", "Asia/Dubai", "Europe/London"];

export function formatTime(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: timezone,
  }).format(date);
}

export function isValidTimezone(timezone: string): boolean {
  try {
    // JavaScript has no "is this valid?" check, but this line throws an error
    // when it doesn't know the timezone.
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

// Returns up to three valid names for the text the model sent, or three common
// examples when nothing matches.
export function suggestTimezones(text: string): string[] {
  const names = Intl.supportedValuesOf("timeZone");
  const wanted = text.trim().replaceAll(" ", "_");

  const matches = names.filter((name) => name.toLowerCase().includes(wanted.toLowerCase()));
  if (matches.length > 0) return matches.slice(0, 3);

  // The built-in list leaves out some valid names, such as Asia/Kolkata, so
  // try the city behind each region too: "Kolkata" becomes "Asia/Kolkata".
  const city = wanted.charAt(0).toUpperCase() + wanted.slice(1).toLowerCase();
  const regions = new Set(names.map((name) => name.split("/")[0]));
  const guesses = [...regions].map((region) => `${region}/${city}`).filter(isValidTimezone);

  return guesses.length > 0 ? guesses.slice(0, 3) : EXAMPLE_TIMEZONES;
}
