import ArticleDetailClient from "./ArticleDetailClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ArticleDetailPage({ params }: Props) {
  const { id } = await params;

  return <ArticleDetailClient id={id} />;
}

