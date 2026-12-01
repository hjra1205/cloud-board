import { useState } from 'react'
import { api } from '../api.js'

// post가 있으면 수정, 없으면 새 글 작성
export default function PostForm({ post, onCancel, onSaved }) {
  const isEdit = Boolean(post)
  const [form, setForm] = useState({
    title: post?.title ?? '',
    content: post?.content ?? '',
    author: post?.author ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const saved = isEdit ? await api.update(post.id, form) : await api.create(form)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <h2>{isEdit ? '글 수정' : '새 글 작성'}</h2>

      <label>
        제목
        <input name="title" value={form.title} onChange={change} maxLength={100} required />
      </label>
      <label>
        작성자
        <input name="author" value={form.author} onChange={change} maxLength={50} required />
      </label>
      <label>
        내용
        <textarea name="content" value={form.content} onChange={change} rows={10} required />
      </label>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="button" onClick={onCancel}>취소</button>
        <span className="spacer" />
        <button type="submit" className="primary" disabled={saving}>
          {saving ? '저장 중...' : isEdit ? '수정 완료' : '등록'}
        </button>
      </div>
    </form>
  )
}
