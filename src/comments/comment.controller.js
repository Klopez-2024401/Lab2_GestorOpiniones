import { Comment } from './comment.model.js';
import { Post } from '../posts/post.model.js';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';

export const createComment = asyncHandler(async (req, res) => {
  const { postId, content } = req.body;

  const foundPost = await Post.findById(postId);
  if (!foundPost) {
    return res.status(404).json({
      success: false,
      message: 'No es posible comentar: la publicación no existe en el sistema',
    });
  }

  const newComment = await Comment.create({
    postId,
    content,
    authorId: req.userId,
    authorUsername: req.user.Username,
  });

  return res.status(201).json({
    success: true,
    message: 'Tu comentario se ha agregado exitosamente',
    data: newComment,
  });
});

export const getCommentsByPost = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ postId: req.params.postId }).sort({
    createdAt: -1,
  });

  return res.status(200).json({
    success: true,
    data: comments,
  });
});

export const updateComment = asyncHandler(async (req, res) => {
  const foundComment = await Comment.findById(req.params.commentId);

  if (!foundComment) {
    return res.status(404).json({
      success: false,
      message: 'El comentario solicitado no existe',
    });
  }

  if (foundComment.authorId !== req.userId) {
    return res.status(403).json({
      success: false,
      message: 'No tienes autorización para modificar comentarios de otros usuarios',
    });
  }

  foundComment.content = req.body.content;
  await foundComment.save();

  return res.status(200).json({
    success: true,
    message: 'El comentario ha sido modificado satisfactoriamente',
    data: foundComment,
  });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const foundComment = await Comment.findById(req.params.commentId);

  if (!foundComment) {
    return res.status(404).json({
      success: false,
      message: 'No se encontró el comentario a eliminar',
    });
  }

  if (foundComment.authorId !== req.userId) {
    return res.status(403).json({
      success: false,
      message: 'No tienes permisos para borrar comentarios de otros usuarios',
    });
  }

  await foundComment.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'El comentario se ha eliminado de forma correcta',
  });
});
