import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_main/profile/$id')({
  component: UserProfile,
})

function UserProfile() {
  const { id } = Route.useParams()
  return <h1 className="h2-semibold text-dark200_light900">Profile of user {id}</h1>
}
