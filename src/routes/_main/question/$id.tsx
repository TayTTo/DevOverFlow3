import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { mockQuestions } from '@/lib/mock-questions'

// PATTERN: dynamic segment. Next.js [id] → TanStack $id.
// The file question/$id.tsx matches /question/1, /question/2, ...
export const Route = createFileRoute('/_main/question/$id')({
  loader: ({ params }) => {
    // params.id is typed as string, and it's not a Promise like in Next 15.
    const question = mockQuestions.find((q) => q._id === params.id)
    // Throwing notFound() renders notFoundComponent below instead of the page.
    if (!question) throw notFound()
    return { question }
  },
  notFoundComponent: () => <p className="paragraph-regular">Question not found.</p>,
  component: QuestionDetails,
})

function QuestionDetails() {
  const { question } = Route.useLoaderData()

  return (
    <article className="flex flex-col gap-4">
      <h1 className="h2-semibold text-dark200_light900">{question.title}</h1>
      <p className="paragraph-regular text-dark400_light700">{question.description}</p>
      <p className="small-regular text-dark400_light700">
        asked by{' '}
        {/* Typed link with params: TypeScript knows /profile/$id needs an `id`. */}
        <Link to="/profile/$id" params={{ id: question.author._id }} className="primary-text-gradient">
          {question.author.name}
        </Link>
      </p>
    </article>
  )
}
