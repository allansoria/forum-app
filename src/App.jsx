import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import NewPost from './pages/NewPost'
import PostDetail from './pages/PostDetail'
import EditPost from './pages/EditPost'

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new" element={<NewPost />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/post/:id/edit" element={<EditPost />} />
        <Route
          path="*"
          element={
            <div className="container" style={{ paddingTop: 48 }}>
              <p className="home-loading">That page isn't pinned up here.</p>
              <Link to="/" className="btn">
                Back to the board
              </Link>
            </div>
          }
        />
      </Routes>
    </>
  )
}
