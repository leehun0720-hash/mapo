self.addEventListener('push', (event) => {
  const seq = event.data?.json()?.seq
  if (!Number.isSafeInteger(seq) || seq < 1) return
  event.waitUntil(
    self.registration.showNotification('마포구의회 · 관심 의안', {
      body: '새 의안 소식이 있습니다. 알림함에서 원문과 처리 현황을 확인하세요.',
      tag: 'mapoe-bill-' + seq,
      lang: 'ko',
      icon: '/images/common/ico_council.png',
    }),
  )
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.openWindow('/assembly/alerts#my-notices'))
})
