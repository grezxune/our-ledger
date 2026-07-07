import { redirect } from "next/navigation";

interface SnapshotRedirectPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Legacy monthly report route kept for existing bookmarked links.
 */
export default async function EntitySnapshotRedirectPage({ params }: SnapshotRedirectPageProps) {
  const { id } = await params;
  redirect(`/entity/${id}/report`);
}
