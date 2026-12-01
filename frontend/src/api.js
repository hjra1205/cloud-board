// 프론트는 항상 같은 출처의 /api 로 요청한다.
// 배포 환경: nginx가 /api → backend Service 로 프록시 (CORS 불필요)
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`요청 실패 (HTTP ${res.status})`)
  }
  return res.status === 204 ? null : res.json()
}

export const api = {
  list: () => request('/posts'),
  get: (id) => request(`/posts/${id}`),
  create: (post) => request('/posts', { method: 'POST', body: JSON.stringify(post) }),
  update: (id, post) => request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(post) }),
  remove: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  info: () => request('/info'),
}
