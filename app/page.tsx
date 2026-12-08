import Library from "@/components/Library";

export default async function Home({ searchParams }: { searchParams: Promise<{ course?: string | string[]; tab?: string | string[] }> }) {
  const initial = await searchParams;
  return <Library initial={initial} key={JSON.stringify(initial)} />;
}
