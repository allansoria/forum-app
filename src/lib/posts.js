import { supabase } from './supabaseClient'

// Fetch every post, plus each post's comment count and movie-rating
// summary (average score + how many people rated it, and this visitor's
// own rating if they've given one). Like/dislike counts live directly
// on the post row, so those need no extra lookup.
export async function fetchPosts(raterId) {
  const { data: posts, error: postsError } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })

  if (postsError) throw postsError
  if (!posts.length) return []

  const postIds = posts.map((p) => p.id)

  const { data: comments, error: commentsError } = await supabase
    .from('comments')
    .select('post_id')
    .in('post_id', postIds)

  if (commentsError) throw commentsError

  const { data: ratings, error: ratingsError } = await supabase
    .from('ratings')
    .select('post_id, score, rater_id')
    .in('post_id', postIds)

  if (ratingsError) throw ratingsError

  const commentCounts = {}
  for (const c of comments) {
    commentCounts[c.post_id] = (commentCounts[c.post_id] || 0) + 1
  }

  const ratingSums = {}
  const ratingCounts = {}
  const myRatings = {}
  for (const r of ratings) {
    ratingSums[r.post_id] = (ratingSums[r.post_id] || 0) + r.score
    ratingCounts[r.post_id] = (ratingCounts[r.post_id] || 0) + 1
    if (r.rater_id === raterId) myRatings[r.post_id] = r.score
  }

  return posts.map((p) => ({
    ...p,
    likeCount: p.like_count,
    dislikeCount: p.dislike_count,
    commentCount: commentCounts[p.id] || 0,
    ratingAverage: ratingCounts[p.id] ? ratingSums[p.id] / ratingCounts[p.id] : 0,
    ratingCount: ratingCounts[p.id] || 0,
    myRating: myRatings[p.id] || 0,
  }))
}

export async function fetchPost(postId, raterId) {
  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', postId)
    .single()

  if (error) throw error

  const { data: ratings, error: ratingsError } = await supabase
    .from('ratings')
    .select('score, rater_id')
    .eq('post_id', postId)

  if (ratingsError) throw ratingsError

  const ratingCount = ratings.length
  const ratingAverage = ratingCount
    ? ratings.reduce((sum, r) => sum + r.score, 0) / ratingCount
    : 0
  const myRating = ratings.find((r) => r.rater_id === raterId)?.score || 0

  return {
    ...post,
    likeCount: post.like_count,
    dislikeCount: post.dislike_count,
    ratingAverage,
    ratingCount,
    myRating,
  }
}

export async function createPost({
  title,
  content,
  authorName,
  authorId,
  tags = [],
  genres = [],
  imageUrl = null,
}) {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      title,
      content,
      author_name: authorName,
      author_id: authorId,
      tags,
      genres,
      image_url: imageUrl || null,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updatePost(postId, { title, content, tags = [], genres = [], imageUrl = null }) {
  const { data, error } = await supabase
    .from('posts')
    .update({
      title,
      content,
      tags,
      genres,
      image_url: imageUrl || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', postId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deletePost(postId) {
  const { error } = await supabase.from('posts').delete().eq('id', postId)
  if (error) throw error
}

// Post-level voting: unlimited clicks, no per-visitor tracking. Every
// click just adds 1 via a Postgres function, so simultaneous clicks
// (from anyone) always add up correctly instead of racing on a
// read-then-write from the client.
export async function likePost(postId) {
  const { error } = await supabase.rpc('increment_like', { post_id: postId })
  if (error) throw error
}

export async function dislikePost(postId) {
  const { error } = await supabase.rpc('increment_dislike', { post_id: postId })
  if (error) throw error
}

// Movie rating: one score per (post, visitor). Rating again updates
// your existing score instead of adding a second one, via upsert.
export async function rateMovie(postId, raterId, score) {
  const { error } = await supabase
    .from('ratings')
    .upsert(
      { post_id: postId, rater_id: raterId, score, updated_at: new Date().toISOString() },
      { onConflict: 'post_id,rater_id' }
    )
  if (error) throw error
}

export async function fetchComments(postId) {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function createComment({ postId, content, authorName, authorId }) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, content, author_name: authorName, author_id: authorId })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteComment(commentId) {
  const { error } = await supabase.from('comments').delete().eq('id', commentId)
  if (error) throw error
}
