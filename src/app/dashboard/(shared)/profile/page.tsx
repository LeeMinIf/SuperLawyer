"use client"

/**
 * User Profile Page
 * Shows User Information for all roles
 * Shows System Information for SuperAdmin only
 * Allows editing of full name and profile picture
 */

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { User, Mail, Briefcase, Building2, Shield, Calendar, Info, Edit, Save, X, Camera, Trash2, Lock, Eye, EyeOff } from "lucide-react"
import { isSuperAdmin } from "@/lib/rbac"

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState("")
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removeImageFlag, setRemoveImageFlag] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Password change state
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user?.name) {
      setEditedName(session.user.name)
    }
  }, [session?.user?.name])

  // Show loading state while session is being fetched
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    return null
  }

  const isSuper = isSuperAdmin(session)

  // Get user initials for avatar (first letter of first name and first letter of last name)
  const getUserInitials = () => {
    if (!session?.user?.name) return 'U'
    const nameParts = session.user.name.trim().split(' ').filter(n => n.length > 0)
    if (nameParts.length === 0) return 'U'
    if (nameParts.length === 1) return nameParts[0][0].toUpperCase()

    const firstInitial = nameParts[0][0]
    const lastInitial = nameParts[nameParts.length - 1][0]
    return (firstInitial + lastInitial).toUpperCase()
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
      if (!validTypes.includes(file.type)) {
        setError("Invalid file type. Only JPEG, PNG, and WebP are allowed.")
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Maximum size is 5MB.")
        return
      }

      setSelectedImage(file)
      setRemoveImageFlag(false) // Reset remove flag when new image is selected
      setError(null)

      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    setPreviewUrl(null)
    setRemoveImageFlag(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      setError(null)

      const formData = new FormData()
      formData.append("name", editedName)

      if (removeImageFlag) {
        formData.append("removeImage", "true")
      } else if (selectedImage) {
        formData.append("profilePicture", selectedImage)
      }

      const response = await fetch("/api/profile", {
        method: "PUT",
        body: formData,
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || "Failed to update profile")
        return
      }

      // Update session with new data
      const updatedSession = {
        ...session,
        user: {
          ...session.user,
          name: data.data.name,
          profilePicture: data.data.profilePicture,
        },
      }

      await update(updatedSession)

      setIsEditing(false)
      setSelectedImage(null)
      setPreviewUrl(null)
      setRemoveImageFlag(false)

      // Reload page to ensure navbar sees the updated session
      setTimeout(() => {
        window.location.reload()
      }, 100)
    } catch (error) {
      console.error("Error updating profile:", error)
      setError("An error occurred while updating profile")
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditedName(session.user.name || "")
    setSelectedImage(null)
    setPreviewUrl(null)
    setRemoveImageFlag(false)
    setError(null)
  }

  const handleChangePassword = async () => {
    try {
      setPasswordLoading(true)
      setPasswordError(null)
      setPasswordSuccess(null)

      // Validation
      if (!currentPassword || !newPassword || !confirmPassword) {
        setPasswordError("All password fields are required")
        return
      }

      if (newPassword !== confirmPassword) {
        setPasswordError("New passwords do not match")
        return
      }

      if (newPassword.length < 6) {
        setPasswordError("New password must be at least 6 characters long")
        return
      }

      if (currentPassword === newPassword) {
        setPasswordError("New password must be different from current password")
        return
      }

      const response = await fetch("/api/profile/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setPasswordError(data.error || "Failed to change password")
        return
      }

      setPasswordSuccess("Password changed successfully!")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")

      // Close the form after 2 seconds
      setTimeout(() => {
        setIsChangingPassword(false)
        setPasswordSuccess(null)
      }, 2000)
    } catch (error) {
      console.error("Error changing password:", error)
      setPasswordError("An error occurred while changing password")
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleCancelPasswordChange = () => {
    setIsChangingPassword(false)
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setPasswordError(null)
    setPasswordSuccess(null)
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-muted-foreground">View your account information and settings</p>
        </div>
        {!isEditing ? (
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-white"
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
              className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={loading}
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
            >
              <Save className="mr-2 h-4 w-4" />
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="h-20 w-20">
                {!removeImageFlag && (previewUrl || session.user.profilePicture) ? (
                  <AvatarImage src={previewUrl || session.user.profilePicture || ""} alt={session.user.name || ""} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold">
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-lg transition-colors cursor-pointer"
                    type="button"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                  {!removeImageFlag && (previewUrl || session.user.profilePicture) && (
                    <button
                      onClick={handleRemoveImage}
                      className="absolute top-0 right-0 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 shadow-lg transition-colors cursor-pointer"
                      type="button"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>
            <div className="flex-1">
              {isEditing ? (
                <Input
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  placeholder="Full Name"
                  className="text-2xl font-bold mb-2"
                />
              ) : (
                <CardTitle className="text-2xl">{session.user.name}</CardTitle>
              )}
              <CardDescription className="text-base">{session.user.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* User Information Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Email */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Mail className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email Address</p>
                <p className="text-base font-semibold text-foreground">{session.user.email}</p>
              </div>
            </div>

            {/* Role */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Role</p>
                <Badge variant="outline" className="mt-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700">
                  {session.user.role}
                </Badge>
              </div>
            </div>

            {/* Department (only for non-SuperAdmin) */}
            {!isSuper && (
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <Briefcase className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Department</p>
                  <p className="text-base font-semibold text-foreground">{session.user.department || 'N/A'}</p>
                </div>
              </div>
            )}

            {/* Company (only for non-SuperAdmin) */}
            {!isSuper && (
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Company</p>
                  <p className="text-base font-semibold text-foreground">{session.user.companyName || 'N/A'}</p>
                </div>
              </div>
            )}

            {/* Last Activity (placeholder) */}
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <Calendar className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Last Activity</p>
                <p className="text-base font-semibold text-foreground">
                  {new Date().toLocaleDateString('en-MY', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Change Password</CardTitle>
            </div>
            {!isChangingPassword && (
              <Button
                variant="outline"
                onClick={() => setIsChangingPassword(true)}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black dark:hover:text-white"
              >
                <Edit className="mr-2 h-4 w-4" />
                Change Password
              </Button>
            )}
          </div>
          <CardDescription>
            Update your account password to keep your account secure
          </CardDescription>
        </CardHeader>

        {isChangingPassword && (
          <CardContent className="space-y-4">
            {/* Success Message */}
            {passwordSuccess && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <p className="text-green-600 dark:text-green-400 text-sm">{passwordSuccess}</p>
              </div>
            )}

            {/* Error Message */}
            {passwordError && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-600 dark:text-red-400 text-sm">{passwordError}</p>
              </div>
            )}

            {/* Current Password */}
            <div className="space-y-2">
              <label htmlFor="currentPassword" className="text-sm font-medium text-foreground">
                Current Password
              </label>
              <div className="relative">
                <Input
                  id="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  disabled={passwordLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-2">
              <label htmlFor="newPassword" className="text-sm font-medium text-foreground">
                New Password
              </label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min. 6 characters)"
                  disabled={passwordLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                Confirm New Password
              </label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  disabled={passwordLoading}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={handleCancelPasswordChange}
                disabled={passwordLoading}
                className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={handleChangePassword}
                disabled={passwordLoading}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                <Save className="mr-2 h-4 w-4" />
                {passwordLoading ? "Changing..." : "Change Password"}
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* System Information Card (SuperAdmin Only) */}
      {isSuper && (
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Info className="h-5 w-5 text-muted-foreground" />
              <CardTitle>System Information</CardTitle>
            </div>
            <CardDescription>
              Multi-tenant SaaS application for law firms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Version</p>
                <p className="text-lg font-semibold text-foreground">1.0.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Environment</p>
                <p className="text-lg font-semibold text-foreground">Development</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Database</p>
                <p className="text-lg font-semibold text-foreground">MySQL 8.0</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Framework</p>
                <p className="text-lg font-semibold text-foreground">Next.js 14</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
