const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export async function getMentorCohorts(mentorId: string) {
  const res = await fetch(`${BASE_URL}/cohorts?mentorId=${mentorId}`);

  if (!res.ok) throw new Error("Failed to fetch cohorts");
  return res.json(); // Array of cohorts
}