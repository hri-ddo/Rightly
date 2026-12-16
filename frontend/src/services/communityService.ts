import type {
  CommunityCommentResponse,
  CommunityPostResponse,
  CreateCommunityCommentRequest,
  CreateCommunityPostRequest,
  ReportCommunityPostRequest,
} from '../types/api'
import { apiClient } from './apiClient'

export const communityService = {
  async listPosts(): Promise<CommunityPostResponse[]> {
    const { data } = await apiClient.get<CommunityPostResponse[]>('/community/posts')
    return data
  },

  async createPost(body: CreateCommunityPostRequest): Promise<CommunityPostResponse> {
    const { data } = await apiClient.post<CommunityPostResponse>('/community/posts', body)
    return data
  },

  async addComment(postId: string, body: CreateCommunityCommentRequest): Promise<CommunityCommentResponse> {
    const { data } = await apiClient.post<CommunityCommentResponse>(`/community/posts/${postId}/comments`, body)
    return data
  },

  async reportPost(postId: string, body: ReportCommunityPostRequest): Promise<void> {
    await apiClient.post(`/community/posts/${postId}/report`, body)
  },
}