import { TopBar } from "@/components/TopBar";
import { TeacherTabs } from "@/components/TeacherTabs";

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30">
        <TopBar />
        <TeacherTabs />
      </div>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
