import { createFileRoute } from '@tanstack/react-router'
import AuthForm from '@/components/forms/AuthForm'
import { signInWithCredentials } from '@/lib/action/auth.action'
import { signInSchema } from '@/lib/validation'

export const Route = createFileRoute('/_auth/sign-in')({
  component: SignIn,
})

function SignIn() {
  return (
    <div>
      <AuthForm
        formType="SIGN_IN"
        schema={signInSchema}
        defaultValues={{ email: '', password: '' }}
        // Server functions take { data }: this call runs on the server.
        onSubmit={(data) => signInWithCredentials({ data })}
      />
    </div>
  )
}
