import { useEffect, useState } from 'react'
import { api } from './api.js'
import PostList from './components/PostList.jsx'
import PostDetail from './components/PostDetail.jsx'
import PostForm from './components/PostForm.jsx'

// 화면 상태: { name: 'list' } | { name: 'detail', id } | { name: 'new' } | { name: 'edit', post }
export default function App() {
  const [view, setView] = useState({ name: 'list' })
  const [info, setInfo] = useState(null)

  useEffect(() => {
    api.info().then(setInfo).catch(() => setInfo(null))
  }, [view])

  const goList = () => setView({ name: 'list' })

  return (
    <div className="container">
      <header className="header">
        <h1 onClick={goList}>Cloud Board</h1>
        <p className="CI/CD 시연">Kubernetes + ArgoCD로 자동 배포되는 게시판</p>
      </header>

      <main>
        {view.name === 'list' && (
          <PostList
            onSelect={(id) => setView({ name: 'detail', id })}
            onNew={() => setView({ name: 'new' })}
          />
        )}
        {view.name === 'detail' && (
          <PostDetail
            id={view.id}
            onBack={goList}
            onEdit={(post) => setView({ name: 'edit', post })}
            onDeleted={goList}
          />
        )}
        {view.name === 'new' && (
          <PostForm
            onCancel={goList}
            onSaved={(saved) => setView({ name: 'detail', id: saved.id })}
          />
        )}
        {view.name === 'edit' && (
          <PostForm
            post={view.post}
            onCancel={() => setView({ name: 'detail', id: view.post.id })}
            onSaved={(saved) => setView({ name: 'detail', id: saved.id })}
          />
        )}
      </main>

      {/* 시연용: 프론트/백엔드 버전과 응답한 백엔드 Pod 이름 */}
      <footer className="footer">
        <span>frontend {import.meta.env.VITE_APP_VERSION ?? 'local'}</span>
        <span>
          backend {info ? `${info.version} · pod ${info.pod}` : '연결 안 됨'}
        </span>
      </footer>
    </div>
  )
}
