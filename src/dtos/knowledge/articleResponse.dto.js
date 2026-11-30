import { BaseDto } from '../../core/base.dto.js';

export class ArticleResponseDto extends BaseDto {
  #data;

  constructor(article) {
    super();
    this.#data = {
      id: article.id,
      title: article.title,
      problem: article.problem,
      symptoms: article.symptoms,
      cause: article.cause,
      solution: article.solution,
      isActive: Boolean(article.is_active),
      isVerified: Boolean(article.is_verified),
      syncPending: Boolean(article.sync_pending),
      createdAt: article.created_at,
      updatedAt: article.updated_at,
      category: {
        id: article.category_id,
        code: article.category_code,
        name: article.category_name
      }
    };
  }

  toJSON() {
    return this.#data;
  }
}