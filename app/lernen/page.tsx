import { TrainingCourseCards } from "@/components/home-dashboard";

export default function LearningPage() {
  return (
    <main className="min-h-screen px-4 py-5 text-neutral-950 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-5xl">
        <section aria-labelledby="training-title">
          <h1 id="training-title" className="sr-only">Training</h1>
          <TrainingCourseCards />
        </section>
      </div>
    </main>
  );
}
