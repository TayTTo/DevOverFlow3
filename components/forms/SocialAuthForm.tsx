import React from 'react'
import { Button } from '../ui/button'
import { toast } from 'sonner'

const SocialAuthForm = () => {
  const buttonClass = "background-dark400_light900 body-medium text-dark200_light800 min-h-12 flex-1 rounded-2 px-4 py-3 flex-wrap  mt-1.5"
  // TODO(step 07 auth): GitHub/Google login needs Auth.js set up for TanStack Start.
  // Until then the buttons only explain that.
  const handleSignin = (provider: "github" | "google") => {
    toast.info(`Login with ${provider} is not migrated yet`, {
      description: "It comes back in the auth step (07). Use email + password for now.",
    })
  }
  return (
    <div className='flex mt-10 flex-wrap gap-2.5'>
      <Button className={buttonClass} onClick={() => handleSignin("github")}>
        <img src={"/icons/github.svg"} alt='github logo' width={20} height={20} className='invert-colors mr-2.5 object-contain' />
        <span>Login with Github</span>
      </Button>
      <Button className={buttonClass} onClick={() => handleSignin("google")}>
        <img src={"/icons/google.svg"} alt='github logo' width={20} height={20} className='mr-2.5 object-contain' />
        <span>Login with Google</span>
      </Button>
    </div>
  )
}

export default SocialAuthForm
