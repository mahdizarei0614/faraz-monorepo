import { redirect } from 'next/navigation';
// Retain bookmarked URLs without a second, expanded listing screen.
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect('/consultation?opportunityId=' + encodeURIComponent(id));
}
