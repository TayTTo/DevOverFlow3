import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_main/tags/$id')({
  component: TagDetails,
})

function TagDetails() {
  // Without a loader you can read params directly.
  const { id } = Route.useParams()
  return <h1 className="h2-semibold text-dark200_light900">Questions tagged {id}</h1>
}
