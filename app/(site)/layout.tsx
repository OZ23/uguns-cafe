import { getContent } from "@/lib/storage";
import { Header, Footer } from "@/components/Chrome";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  return (
    <>
      <Header c={c} />
      <main>{children}</main>
      <Footer c={c} />
    </>
  );
}
