import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate } from '../format.js'

export default function PostDetail({ id, onBack, onEdit, onDeleted }) {
  const [post, setPost] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.get(id).then(setPost).catch((e) => setError(e.message))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('이 글을 삭제할까요?')) return
    try {
      await api.remove(id)
      onDeleted()
    } catch (e) {
      setError(e.message)
    }
  }

  if (error) return <p className="error">{error}</p>
  if (!post) return <p className="muted">불러오는 중...</p>

  return (
    <article className="detail">
      <h2>{post.title}</h2>
      <div className="meta">
        <span>{post.author}</span>
        <span>작성 {formatDate(post.createdAt)}</span>
        {post.updatedAt !== post.createdAt && <span>수정 {formatDate(post.updatedAt)}</span>}
      </div>
      <div className="content">{post.content}</div>
      <div className="actions">
        <button onClick={onBack}>목록</button>
        <span className="spacer" />
        <button onClick={() => onEdit(post)}>수정</button>
        <button className="danger" onClick={handleDelete}>삭제</button>
      </div>
    </article>
  )
}
