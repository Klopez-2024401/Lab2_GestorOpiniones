import { Post } from './post.model.js';
import { Comment } from '../comments/comment.model.js';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';

export const createPost = asyncHandler(async (req, res) => {
  const { title, category, content } = req.body;

  const newPost = await Post.create({
    title,
    category,
    content,
    authorId: req.userId,
    authorUsername: req.user.Username,
  });

  return res.status(201).json({
    success: true,
    message: 'La publicación se ha creado correctamente',
    data: newPost,
  });
});

export const getPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    data: posts,
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const obtainedPost = await Post.findById(req.params.postId);

  if (!obtainedPost) {
    return res.status(404).json({
      success: false,
      message: 'La publicación solicitada no se encontró en el sistema',
    });
  }

  return res.status(200).json({
    success: true,
    data: obtainedPost,
  });
});

export const updatePost = asyncHandler(async (req, res) => {
  const targetPost = await Post.findById(req.params.postId);

  if (!targetPost) {
    return res.status(404).json({
      success: false,
      message: 'La publicación a modificar no se encontró',
    });
  }

  if (targetPost.authorId !== req.userId) {
    return res.status(403).json({
      success: false,
      message: 'No tienes permisos para modificar esta publicación de otro usuario',
    });
  }

  const { title, category, content } = req.body;

  if (typeof title === 'string') {
    targetPost.title = title;
  }
  if (typeof category === 'string') {
    targetPost.category = category;
  }
  if (typeof content === 'string') {
    targetPost.content = content;
  }

  await targetPost.save();

  return res.status(200).json({
    success: true,
    message: 'Se ha actualizado la publicación correctamente',
    data: targetPost,
  });
});

export const deletePost = asyncHandler(async (req, res) => {
  const targetPost = await Post.findById(req.params.postId);

  if (!targetPost) {
    return res.status(404).json({
      success: false,
      message: 'No se encontró la publicación para eliminar',
    });
  }

  if (targetPost.authorId !== req.userId) {
    return res.status(403).json({
      success: false,
      message: 'No tienes permisos para eliminar la publicación de otro usuario',
    });
  }

  await Comment.deleteMany({ postId: targetPost._id });
  await targetPost.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'La publicación ha sido eliminada correctamente',
  });
});
