import { notFound } from "next/navigation";
import DigitalDostApp from "@/components/DigitalDostApp";
import { isDashboardSection } from "@/lib/dashboard-sections";

type SectionPageProps = {
  params: Promise<{ section: string }>;
};

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  if (!isDashboardSection(section)) notFound();

  return <DigitalDostApp section={section} />;
}
