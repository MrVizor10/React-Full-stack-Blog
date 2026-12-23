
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
  const [currentPage, setCurrentPage] = useState(1)
  const postsPerPage = 5

  const cat = useLocation().search

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/api/posts${cat}`)
        setPosts(res.data)
        setCurrentPage(1)

      } catch (error) {
        console.log(error)

      }
    }

    fetchData()
  }, [cat])

  const lastIndex = currentPage * postsPerPage
  const firstIndex = lastIndex - postsPerPage

  const currentPosts = posts.slice(firstIndex, lastIndex)
  const totalPages = Math.ceil(posts.length / postsPerPage)

  return (
    <div className='home'>
      <div className="posts">
        {currentPosts.map(post => (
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

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              className={currentPage === index + 1 ? "active" : ""}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default Home
