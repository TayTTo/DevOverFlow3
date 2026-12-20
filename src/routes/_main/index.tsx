import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'

import QuestionCard from '@/components/cards/QuestionCard'
import HomeFilter from '@/components/filter/HomeFilter'
import LocalSearch from '@/components/search/LocalSearch'
import { Button } from '@/components/ui/button'
import { findQuestions } from '@/lib/mock-questions'

// PATTERN: typed search params.
// Next.js gave you `searchParams` as loose strings. TanStack validates the URL
// (?query=react&filter=javascript) with this schema, so `query` and `filter`
// are typed everywhere: in the loader, in Route.useSearch(), and in <Link search>.
const homeSearchSchema = z.object({
  query: z.string().optional(),
  filter: z.string().optional(),
})

export const Route = createFileRoute('/_main/')({
  validateSearch: homeSearchSchema,

  // PATTERN: loader = data for the page, fetched before it renders.
  // `loaderDeps` says which search params the loader uses, so the loader
  // re-runs when ?query or ?filter changes.
  loaderDeps: ({ search }) => ({ query: search.query, filter: search.filter }),
  loader: ({ deps }) => ({ questions: findQuestions(deps) }),

  component: Home,
})

function Home() {
  // Whatever the loader returned, fully typed.
  const { questions } = Route.useLoaderData()

  return (
    <>
      <section className="flex flex-col-reverse sm:flex-row justify-between w-full sm:items-center">
        <h1 className="h1-bold text-dark100_light900">All questions</h1>
        <Button className="primary-gradient min-h-[46px] px-4 py-3 text-light-900" asChild>
          {/* PATTERN: <Link to>. `to` is checked against your routes. */}
          <Link to="/ask-question">Ask a question</Link>
        </Button>
      </section>
      <section className="mt-11">
        <LocalSearch placeholder="Search questions..." otherClasses="flex-1" />
        <HomeFilter />
      </section>
      <div className="mt-10 flex flex-col gap-6">
        {questions.length === 0 && (
          <p className="paragraph-regular text-dark400_light700">No questions found.</p>
        )}
        {questions.map((question) => (
          <QuestionCard key={question._id} question={question} />
        ))}
      </div>
    </>
  )
}
