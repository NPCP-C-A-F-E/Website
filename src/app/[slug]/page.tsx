import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaPage } from "@/components/pages/area";
import { CasePage } from "@/components/pages/case";
import { CategoryPage } from "@/components/pages/category";
import { PostPage } from "@/components/pages/post";
import { ServicePage } from "@/components/pages/service";
import { areas, cases, categories, postBody, posts, services } from "@/server/site";

// Os endereços do site atual ficam todos na raiz (/nome-da-pagina). Aqui cada um recebe o desenho do seu tipo.
export const dynamicParams = false;
export const generateStaticParams = () =>
  [...areas, ...services.filter((s) => s.slug !== "analise-de-agua"), ...cases, ...categories, ...posts].map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const by = <T extends { slug: string }>(list: T[], slug: string) => list.find((x) => x.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = by(areas, slug) ?? by(services, slug);
  const item = by(cases, slug);
  const post = by(posts, slug);
  const cat = by(categories, slug);
  const body = post && postBody(slug);
  const title = page?.title || item?.metaTitle || body?.metaTitle || (cat && `${cat.name} - Blog da CIMATEC jr`) || undefined;
  const description = page?.description || item?.description || body?.description || post?.excerpt || (cat && `Artigos da CIMATEC jr sobre ${cat.name.toLowerCase()}.`) || undefined;
  const image = post?.image ?? item?.image;
  return { title, description, alternates: { canonical: `/${slug}` }, openGraph: { title, description, type: post ? "article" : "website", ...(image && { images: [image.src] }) } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const area = by(areas, slug);
  if (area) return <AreaPage area={area} />;
  const service = by(services, slug);
  if (service) return <ServicePage service={service} />;
  const item = by(cases, slug);
  if (item) return <CasePage item={item} />;
  if (by(categories, slug)) return <CategoryPage slug={slug} />;
  const post = by(posts, slug);
  if (post) return <PostPage post={post} />;
  notFound();
}
