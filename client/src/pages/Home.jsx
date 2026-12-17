
import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from "axios"

const previewLength = 160

const getPreview = (html) => {
  const doc = new DOMParser().parseFromString(html ?? "", "text/html")
  doc.body.querySelectorAll("p, br, div, li, blockquote, h1, h2, h3, h4, h5, h6, pre")
    .forEach(block => block.after(" "))

  const text = doc.body.textContent.replace(/\s+/g, " ").trim()
  if (text.length <= previewLength) return text

  const lastSpace = text.lastIndexOf(" ", previewLength)
  return text.slice(0, lastSpace > 0 ? lastSpace : previewLength) + "…"
}

const Home = () => {

  const [posts, setPosts] = useState([])

  const cat = useLocation().search

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/api/posts${cat}`)
        setPosts(res.data)
        
      } catch (error) {
        console.log(error)
        
      }
    }

    fetchData()
  }, [cat])

  return (
    <div className='home'>
      <div className="posts">
        {posts.map(post => (
          <div className="post" key={post.id}>
            {post.img && (
              <div className="img">
                <img src={`../upload/${post.img}`} alt='' />
              </div>
            )}
            <div className="content">
              <Link className='link' to={`/post/${post.id}`}>
                <h1>{post.title}</h1>
              </Link>
              <p>{getPreview(post.desc)}</p>
              <Link className="link read-more" to={`/post/${post.id}`}>Read More</Link>
            </div>

          </div>
        ))}
      </div>
    </div>
  )
}

export default Home
