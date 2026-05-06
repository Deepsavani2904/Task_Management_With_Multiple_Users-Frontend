import { useState, useEffect } from 'react'
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from '../redux/api/profileApi'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

const Profile = () => {
  const { data, isLoading } = useGetProfileQuery()
  const [ updateProfile, { isLoading: updating } ] = useUpdateProfileMutation()

  const user = data?.data

  const [ name, setName ] = useState('')

  useEffect(() => {
    if (user?.name) {
      setName(user.name)
    }
  }, [ user ])

  const handleUpdate = async () => {
    if (!name.trim()) return
    await updateProfile({ name })
  }

  return (
    <div className="flex bg-stone-950 min-h-screen w-full">

      <main className="flex-1 flex items-center justify-center px-3 sm:px-6 md:px-8 lg:px-10 py-8">

        <Card
          className="
            w-full
            max-w-[420px]
            sm:max-w-[420px]
            md:max-w-[420px]
            lg:w-[420px]
            bg-stone-900
            border-stone-800
            text-white
          "
        >

          <CardHeader className="text-center px-4 sm:px-6">
            <CardTitle className="text-lg sm:text-xl">
              My Profile
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4 sm:space-y-5 px-4 sm:px-6 pb-6">

            <div className="space-y-1">
              <Label className="text-stone-300 text-sm">Email</Label>
              <div className="text-sm text-stone-400 break-all">
                {user?.email}
              </div>
            </div>


            <div className="space-y-1">
              <Label className="text-stone-300 text-sm">Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-stone-800 border-stone-700 text-white text-sm sm:text-base"
              />
            </div>


            <Button
              onClick={handleUpdate}
              disabled={updating}
              className="w-full bg-orange-500 hover:bg-orange-600 text-sm sm:text-base"
            >
              {updating ? 'Updating...' : 'Update Profile'}
            </Button>

          </CardContent>
        </Card>

      </main>
    </div>
  )
}

export default Profile