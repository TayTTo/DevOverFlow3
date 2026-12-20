import { createFileRoute } from '@tanstack/react-router'
import AuthForm from '@/components/forms/AuthForm'
import { signUpWithCredentials } from '@/lib/action/auth.action'
import { signUpSchema } from '@/lib/validation'

export const Route = createFileRoute('/_auth/sign-up')({
  component: SignUp,
})

function SignUp() {
  return (
    <div>
      <AuthForm
        formType="SIGN_UP"
        schema={signUpSchema}
        defaultValues={{ email: '', password: '', username: '', name: '' }}
        onSubmit={(data) => signUpWithCredentials({ data })}
      />
    </div>
  )
}
