export async function getSearchStats() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/search/stats`);
    if (!res.ok) throw new Error("Failed to fetch stats");
    return res.json();
  }