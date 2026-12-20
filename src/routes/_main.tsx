import { createFileRoute, Outlet } from '@tanstack/react-router'
import LeftSideBar from '@/components/navigation/LeftSideBar'
import Navbar from '@/components/navigation/navbar'
import RightSideBar from '@/components/navigation/RightSideBar'

<<<<<<< HEAD
=======
// PATTERN: pathless layout route.
// The leading "_" keeps "main" out of the URL. Every file in src/routes/_main/
// renders inside <Outlet /> below: /tags → _main/tags.tsx, / → _main/index.tsx.
>>>>>>> 017cb6cf7f02040ecd6dd9c4146b642fb64c2cf1
export const Route = createFileRoute('/_main')({
  component: MainLayout,
})

function MainLayout() {
  return (
<<<<<<< HEAD
    <>
      <main className='background-light850_dark100 relative'>
        <div>
          <Navbar />
        </div>
        <div className='flex'>
          <LeftSideBar />
          <section className='flex flex-col lg:pl-[266] sm:pl-[80] background-light900_dark200 light-border min-h-screen pt-[108px] w-full min-lg:pr-[332]'>
            <div className='mx-auto w-full max-w-5xl'>
              <Outlet />
            </div>
          </section>
          <RightSideBar />
        </div>
      </main>
    </>
  )
}

=======
    <main className='background-light850_dark100 relative'>
      <div>
        <Navbar />
      </div>
      <div className='flex'>
        <LeftSideBar />
        <section className='flex flex-col lg:pl-[266] sm:pl-[80] background-light900_dark200 light-border min-h-screen pt-[108px] w-full min-lg:pr-[332]'>
          <div className='mx-auto w-full max-w-5xl'>
            <Outlet />
          </div>
        </section>
        <RightSideBar />
      </div>
    </main>
  )
}
>>>>>>> 017cb6cf7f02040ecd6dd9c4146b642fb64c2cf1
