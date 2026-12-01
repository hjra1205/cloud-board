import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate } from '../format.js'

export default function PostList({ onSelect, onNew }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.list()
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section>
      <div className="toolbar">
        <h2>게시글 목록 <small>({posts.length})</small></h2>
        <button className="primary" onClick={onNew}>글쓰기</button>
      </div>

      {loading && <p className="muted">불러오는 중...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="muted">아직 게시글이 없습니다. 첫 글을 작성해 보세요.</p>
      )}

      {posts.length > 0 && (
        <table className="post-table">
          <thead>
            <tr>
              <th className="col-id">번호</th>
              <th>제목</th>
              <th className="col-author">작성자</th>
              <th className="col-date">작성일</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id} onClick={() => onSelect(post.id)}>
                <td className="col-id">{post.id}</td>
                <td className="title-cell">{post.title}</td>
                <td className="col-author">{post.author}</td>
                <td className="col-date">{formatDate(post.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
