import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_main/index1')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_main/layout"!</div>
}
