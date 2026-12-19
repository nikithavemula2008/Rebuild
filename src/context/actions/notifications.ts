import { useCallback } from 'react'
import { isLive, getDefaultState, type ActionDeps } from '@/context/store'
import { clearDemoPasswords } from '@/lib/demoAuth'

/** Notifications and demo reset. */
export function useNotificationActions(deps: ActionDeps) {
  const { setState, currentUser, showToast, sync } = deps

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      if (!currentUser) return
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && n.userId === currentUser.id ? { ...n, isRead: true } : n,
        ),
      }))
      sync((r) => r.markNotificationsRead(currentUser.id, [notificationId]))
    },
    [currentUser, setState, sync],
  )

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n,
      ),
    }))
    sync((r) => r.markNotificationsRead(currentUser.id))
  }, [currentUser, setState, sync])

  const resetDemoData = useCallback(() => {
    if (isLive) {
      showToast('Not available', 'Demo reset only works when Supabase is not connected.', 'error')
      return
    }
    const fresh = getDefaultState()
    clearDemoPasswords()
    setState(fresh)
    showToast('Demo data restored', 'All sample posts and profiles are reset.', 'success')
  }, [setState, showToast])

  return { markNotificationRead, markAllNotificationsRead, resetDemoData }
}
