import { TrainingCourseCards } from "@/components/home-dashboard";
import { LearningPathWorld } from "@/components/learning-path-world";

export default function LearningPage() {
  return (
    <main className="min-h-screen px-4 py-5 text-white sm:px-8 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <section aria-labelledby="training-title">
          <h1 id="training-title" className="sr-only">Training</h1>
          <LearningPathWorld />
          <h2 className="mb-3 mt-8 border-b border-[#d4af37]/20 pb-3 text-xl font-bold tracking-tight sm:text-2xl">Weitere Trainingsbereiche</h2>
          <TrainingCourseCards />
        </section>
      </div>
    </main>
  );
}
